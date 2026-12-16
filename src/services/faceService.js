import * as faceapi from '@vladmandic/face-api';
import { normalizeExpressions } from '../utils/emotions';
import { formatPercent } from '../utils/format';

const MODEL_BASE_URL = `${import.meta.env.BASE_URL}models`;
const REQUIRED_MANIFESTS = [
  'tiny_face_detector_model-weights_manifest.json',
  'face_expression_model-weights_manifest.json',
];

let modelsLoaded = false;
let loadPromise = null;

async function verifyModelManifests() {
  for (const filename of REQUIRED_MANIFESTS) {
    const url = `${MODEL_BASE_URL}/${filename}`;
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} за ${filename}`);
    }
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error(`Невалиден тип отговор за ${filename} (липсва JSON манифест)`);
    }
    await res.json();
  }
}

async function ensureBackend() {
  const current = faceapi.tf?.getBackend?.();
  if (current === 'webgl' || current === 'cpu') {
    await faceapi.tf.ready();
    return;
  }

  try {
    const ok = await faceapi.tf.setBackend('webgl');
    if (ok) {
      await faceapi.tf.ready();
      return;
    }
  } catch {
    // Преминаване към CPU backend при липса на WebGL
  }

  await faceapi.tf.setBackend('cpu');
  await faceapi.tf.ready();
}

export async function loadModels() {
  if (modelsLoaded) return;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    await ensureBackend();
    await verifyModelManifests();
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_BASE_URL),
      faceapi.nets.faceExpressionNet.loadFromUri(MODEL_BASE_URL),
    ]);
    modelsLoaded = true;
  })().catch((err) => {
    loadPromise = null;
    modelsLoaded = false;
    throw err;
  });

  return loadPromise;
}

export async function detectFaces(input, options = {}) {
  const inputSize = options.inputSize ?? 320;
  const scoreThreshold = options.scoreThreshold ?? 0.5;

  const detectorOptions = new faceapi.TinyFaceDetectorOptions({
    inputSize,
    scoreThreshold,
  });

  const rawDetections = await faceapi
    .detectAllFaces(input, detectorOptions)
    .withFaceExpressions();

  return rawDetections
    .map((item) => {
      const { box, score } = item.detection;
      const { dominant, distribution } = normalizeExpressions(item.expressions);
      return {
        box: {
          x: box.x,
          y: box.y,
          width: box.width,
          height: box.height,
        },
        score,
        dominant,
        distribution,
      };
    })
    .sort((a, b) => b.box.width * b.box.height - a.box.width * a.box.height);
}

function getMediaIntrinsicSize(mediaEl) {
  if (!mediaEl) return { width: 0, height: 0 };
  if ('videoWidth' in mediaEl && mediaEl.videoWidth > 0) {
    return { width: mediaEl.videoWidth, height: mediaEl.videoHeight };
  }
  if ('naturalWidth' in mediaEl && mediaEl.naturalWidth > 0) {
    return { width: mediaEl.naturalWidth, height: mediaEl.naturalHeight };
  }
  return { width: 0, height: 0 };
}

export function clearOverlay(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

export function drawOverlay(canvas, mediaEl, faces) {
  if (!canvas || !mediaEl) return;

  const src = getMediaIntrinsicSize(mediaEl);
  const dstW = mediaEl.clientWidth;
  const dstH = mediaEl.clientHeight;
  if (!src.width || !src.height || !dstW || !dstH) {
    clearOverlay(canvas);
    return;
  }

  // Скалиране на canvas backing store спрямо devicePixelRatio за остри 1px линии
  const dpr = window.devicePixelRatio || 1;
  const targetW = Math.round(dstW * dpr);
  const targetH = Math.round(dstH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, dstW, dstH);

  if (!faces || faces.length === 0) return;

  // Изчисляване на единния мащаб и letterbox отместването за object-fit: contain,
  // така че координатите от оригиналния кадър да съвпадат точно с видимата площ
  const scale = Math.min(dstW / src.width, dstH / src.height);
  const offsetX = (dstW - src.width * scale) / 2;
  const offsetY = (dstH - src.height * scale) / 2;

  faces.forEach((face, index) => {
    const isPrimary = index === 0;
    const x = Math.round(offsetX + face.box.x * scale);
    const y = Math.round(offsetY + face.box.y * scale);
    const w = Math.round(face.box.width * scale);
    const h = Math.round(face.box.height * scale);

    ctx.lineWidth = isPrimary ? 2 : 1;
    ctx.strokeStyle = isPrimary ? '#0F52BA' : '#71717A';
    ctx.strokeRect(x, y, w, h);

    if (!face.dominant) return;

    const label = face.dominant.label;
    ctx.font = '600 12px "JetBrains Mono", "Cascadia Code", Consolas, monospace';
    const textMetrics = ctx.measureText(label);
    const padX = 6;
    const labelH = 20;
    const labelW = Math.ceil(textMetrics.width + padX * 2);

    // Задържане на етикета в границите на видимия canvas (отгоре или вътре при липса на място)
    const labelX = Math.max(0, Math.min(x, dstW - labelW));
    const labelY = y >= labelH + 2 ? y - labelH : Math.min(y, dstH - labelH);

    ctx.fillStyle = isPrimary ? '#0F52BA' : '#3F3F46';
    ctx.fillRect(labelX, labelY, labelW, labelH);

    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, labelX + padX, labelY + labelH / 2);
  });
}

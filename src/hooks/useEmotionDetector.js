import { useCallback, useEffect, useRef, useState } from 'react';
import { clearOverlay, detectFaces, drawOverlay } from '../services/faceService';

export function useEmotionDetector({ mode, modelsReady, videoRef, canvasRef, streamActive, paused }) {
  const [faces, setFaces] = useState([]);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [latencyMs, setLatencyMs] = useState(null);
  const [inferenceError, setInferenceError] = useState(null);

  const rafIdRef = useRef(null);
  const inFlightRef = useRef(false);
  const latestFacesRef = useRef([]);
  const activeMediaRef = useRef(null);

  const reset = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    inFlightRef.current = false;
    latestFacesRef.current = [];
    activeMediaRef.current = null;
    setFaces([]);
    setHasAnalyzed(false);
    setLatencyMs(null);
    setInferenceError(null);
    clearOverlay(canvasRef.current);
  }, [canvasRef]);

  useEffect(() => {
    reset();
  }, [mode, reset]);

  useEffect(() => {
    if (mode !== 'camera' || !modelsReady || !streamActive || paused) {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      return;
    }

    let cancelled = false;
    activeMediaRef.current = videoRef.current;

    const tick = async () => {
      if (cancelled) return;

      const videoEl = videoRef.current;
      const canvasEl = canvasRef.current;

      if (videoEl && videoEl.readyState >= 2 && videoEl.videoWidth > 0 && !inFlightRef.current) {
        inFlightRef.current = true;
        const start = performance.now();
        try {
          const detected = await detectFaces(videoEl, { inputSize: 320, scoreThreshold: 0.5 });
          if (!cancelled) {
            const elapsed = performance.now() - start;
            latestFacesRef.current = detected;
            setFaces(detected);
            setHasAnalyzed(true);
            setLatencyMs(elapsed);
            setInferenceError(null);
            drawOverlay(canvasEl, videoEl, detected);
          }
        } catch (err) {
          if (!cancelled) {
            setInferenceError(err?.message || 'Грешка при обработка на видеокадър.');
          }
        } finally {
          inFlightRef.current = false;
        }
      }

      if (!cancelled) {
        rafIdRef.current = requestAnimationFrame(tick);
      }
    };

    rafIdRef.current = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [mode, modelsReady, streamActive, paused, videoRef, canvasRef]);

  const analyzeImage = useCallback(
    async (imgEl, targetCanvas) => {
      if (!modelsReady || !imgEl || !imgEl.naturalWidth) return;
      activeMediaRef.current = imgEl;
      const canvasEl = targetCanvas || canvasRef.current;

      const start = performance.now();
      try {
        const detected = await detectFaces(imgEl, { inputSize: 416, scoreThreshold: 0.45 });
        const elapsed = performance.now() - start;
        latestFacesRef.current = detected;
        setFaces(detected);
        setHasAnalyzed(true);
        setLatencyMs(elapsed);
        setInferenceError(null);
        drawOverlay(canvasEl, imgEl, detected);
      } catch (err) {
        setInferenceError(err?.message || 'Грешка при анализ на изображението.');
        clearOverlay(canvasEl);
      }
    },
    [modelsReady, canvasRef]
  );

  const redrawOverlay = useCallback(
    (mediaEl, targetCanvas) => {
      const el = mediaEl || activeMediaRef.current;
      const canvasEl = targetCanvas || canvasRef.current;
      if (el && canvasEl) {
        drawOverlay(canvasEl, el, latestFacesRef.current);
      }
    },
    [canvasRef]
  );

  return {
    faces,
    primaryFace: faces[0] || null,
    hasAnalyzed,
    latencyMs,
    inferenceError,
    analyzeImage,
    redrawOverlay,
    reset,
  };
}

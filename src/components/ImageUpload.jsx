import { useCallback, useEffect, useRef, useState } from 'react';
import { validateImageFile } from '../utils/errors';
import './CameraFeed.css';
import './ImageUpload.css';

export function ImageUpload({
  canvasRef,
  modelsReady,
  hasAnalyzed,
  faceCount,
  onAnalyzeImage,
  onResize,
  onResetResults,
}) {
  const fileInputRef = useRef(null);
  const imgRef = useRef(null);
  const activeUrlRef = useRef(null);

  const [imageUrl, setImageUrl] = useState(null);
  const [fileMeta, setFileMeta] = useState(null);
  const [fileError, setFileError] = useState(null);
  const [dragging, setDragging] = useState(false);

  const revokeActiveUrl = useCallback(() => {
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      revokeActiveUrl();
    };
  }, [revokeActiveUrl]);

  useEffect(() => {
    const imgEl = imgRef.current;
    if (!imgEl || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      onResize(imgEl, canvasRef.current);
    });
    observer.observe(imgEl);
    return () => observer.disconnect();
  }, [imageUrl, canvasRef, onResize]);

  useEffect(() => {
    if (
      modelsReady &&
      imageUrl &&
      !hasAnalyzed &&
      imgRef.current?.complete &&
      imgRef.current.naturalWidth > 0
    ) {
      onAnalyzeImage(imgRef.current, canvasRef.current);
    }
  }, [modelsReady, imageUrl, hasAnalyzed, onAnalyzeImage, canvasRef]);

  const loadFile = useCallback(
    (file) => {
      const check = validateImageFile(file);
      if (!check.valid) {
        setFileError(check.error);
        return;
      }

      setFileError(null);
      onResetResults();
      revokeActiveUrl();
      const nextUrl = URL.createObjectURL(file);
      activeUrlRef.current = nextUrl;
      setImageUrl(nextUrl);
      setFileMeta({
        name: file.name,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
      });
    },
    [onResetResults, revokeActiveUrl]
  );

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      loadFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      loadFile(file);
    }
  };

  const handleClear = () => {
    revokeActiveUrl();
    setImageUrl(null);
    setFileMeta(null);
    setFileError(null);
    onResetResults();
  };

  const handleImageLoad = () => {
    if (imgRef.current) {
      setFileMeta((prev) =>
        prev
          ? {
              ...prev,
              width: imgRef.current.naturalWidth,
              height: imgRef.current.naturalHeight,
            }
          : prev
      );
      if (modelsReady) {
        onAnalyzeImage(imgRef.current, canvasRef.current);
      }
    }
  };

  const showNoFaceTag = modelsReady && imageUrl && hasAnalyzed && faceCount === 0;

  return (
    <section
      className="glass-card flex flex-col overflow-hidden rounded-2xl transition-all duration-500"
      aria-label="Вход от изображение"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-3">
        <span className="text-xs font-semibold tracking-wide text-zinc-200">
          Изображение
        </span>
        <span className="mono tabular-nums rounded-md border border-white/10 bg-black/30 px-2 py-0.5 text-xs text-zinc-400">
          {fileMeta?.width ? `${fileMeta.width}x${fileMeta.height} · ${fileMeta.sizeKb} KB` : 'JPG / PNG'}
        </span>
      </div>

      <div
        className="viewport relative"
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        {imageUrl ? (
          <>
            <img
              ref={imgRef}
              src={imageUrl}
              alt={fileMeta?.name || 'Качено изображение за анализ'}
              className="viewport__media"
              onLoad={handleImageLoad}
            />
            <canvas ref={canvasRef} className="viewport__canvas" />

            <div className="pointer-events-none absolute inset-3 z-10" aria-hidden="true">
              <span className="absolute top-0 left-0 h-4 w-4 border-t border-l border-white/25" />
              <span className="absolute top-0 right-0 h-4 w-4 border-t border-r border-white/25" />
              <span className="absolute bottom-0 left-0 h-4 w-4 border-b border-l border-white/25" />
              <span className="absolute right-0 bottom-0 h-4 w-4 border-r border-b border-white/25" />
            </div>

            {showNoFaceTag && (
              <span className="mono absolute top-5 left-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-950/75 px-3 py-1 text-[11px] font-semibold tracking-wider text-zinc-200 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
                НЯМА ОТКРИТО ЛИЦЕ
              </span>
            )}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center p-4 sm:p-6">
            <div
              className={`flex h-full w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center transition-all duration-300 ${
                dragging
                  ? 'scale-[0.99] border-sky-400/70 bg-sky-500/10 shadow-[0_0_24px_rgba(56,189,248,0.14)]'
                  : 'border-white/15 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.04]'
              }`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl border transition-all duration-300 ${
                  dragging
                    ? 'border-sky-400/50 bg-sky-400/20 text-sky-300'
                    : 'border-white/10 bg-white/5 text-zinc-300'
                }`}
                aria-hidden="true"
              >
                <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                </svg>
              </div>
              <p className="m-0 text-sm font-semibold text-zinc-100">
                Изберете или пуснете изображение (JPG, PNG)
              </p>
              <p className="m-0 text-xs text-zinc-400">
                Максимален размер: 15 MB. Локална обработка в браузъра.
              </p>
              <button
                type="button"
                className="mt-1 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-zinc-950 shadow-lg transition-all duration-200 hover:bg-zinc-200 active:scale-95"
                onClick={() => fileInputRef.current?.click()}
              >
                Избери файл
              </button>
            </div>
          </div>
        )}
      </div>

      {fileError && (
        <div
          className="flex items-center gap-2 border-t border-red-500/35 bg-red-500/15 px-4 py-2.5 text-xs font-medium text-red-200 transition-all duration-300"
          role="alert"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-red-400" aria-hidden="true" />
          <span>{fileError}</span>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        className="file-input-hidden"
        onChange={handleFileChange}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-white/[0.03] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition-all duration-200 hover:bg-white/20 active:scale-95"
            onClick={() => fileInputRef.current?.click()}
          >
            {imageUrl ? 'Смени изображението' : 'Зареди файл'}
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition-all duration-200 hover:bg-zinc-200 active:scale-95"
            disabled={!imageUrl || !modelsReady}
            onClick={() => imgRef.current && onAnalyzeImage(imgRef.current, canvasRef.current)}
          >
            Анализирай отново
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition-all duration-200 hover:border-white/25 hover:bg-white/10 hover:text-white active:scale-95"
            disabled={!imageUrl}
            onClick={handleClear}
          >
            Изчисти
          </button>
        </div>

        <span className="mono tabular-nums max-w-[200px] truncate text-xs text-zinc-400">
          {faceCount > 0 ? `Открити лица: ${faceCount}` : fileMeta ? fileMeta.name : 'Няма файл'}
        </span>
      </div>
    </section>
  );
}

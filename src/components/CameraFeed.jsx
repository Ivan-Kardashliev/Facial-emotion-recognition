import { useEffect } from 'react';
import './CameraFeed.css';

export function CameraFeed({
  videoRef,
  canvasRef,
  streamStatus,
  streamError,
  devices,
  selectedDeviceId,
  onSelectDevice,
  resolution,
  onRetry,
  onVideoMetadata,
  paused,
  onTogglePause,
  modelsReady,
  hasAnalyzed,
  faceCount,
  onResize,
}) {
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      onResize();
    });
    observer.observe(videoEl);
    return () => observer.disconnect();
  }, [videoRef, onResize]);

  const showNoFaceTag =
    modelsReady && streamStatus === 'active' && !paused && hasAnalyzed && faceCount === 0;

  return (
    <section
      className="glass-card flex flex-col overflow-hidden rounded-2xl transition-all duration-500"
      aria-label="Видео вход от камера"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-3">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full transition-colors duration-300 ${
              streamStatus === 'active' && !paused
                ? 'bg-emerald-400'
                : streamStatus === 'error'
                  ? 'bg-red-400'
                  : 'bg-zinc-500'
            }`}
            aria-hidden="true"
          />
          <span className="text-xs font-semibold tracking-wide text-zinc-200">
            Видеопоток
          </span>
        </div>
        <span className="mono tabular-nums rounded-md border border-white/10 bg-black/30 px-2 py-0.5 text-xs text-zinc-400">
          {resolution ? `${resolution.width}x${resolution.height}` : '—'}
        </span>
      </div>

      <div className="viewport relative">
        <video
          ref={videoRef}
          className="viewport__media"
          autoPlay
          muted
          playsInline
          onLoadedMetadata={onVideoMetadata}
        />
        <canvas ref={canvasRef} className="viewport__canvas" />

        {/* Декоративни ъглови маркери за кадъра, без да променят размерите на video/canvas */}
        <div className="pointer-events-none absolute inset-3 z-10" aria-hidden="true">
          <span className="absolute top-0 left-0 h-4 w-4 border-t border-l border-white/25" />
          <span className="absolute top-0 right-0 h-4 w-4 border-t border-r border-white/25" />
          <span className="absolute bottom-0 left-0 h-4 w-4 border-b border-l border-white/25" />
          <span className="absolute right-0 bottom-0 h-4 w-4 border-r border-b border-white/25" />
        </div>

        {streamStatus === 'requesting' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-zinc-950/90 p-5 text-center backdrop-blur-sm">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-zinc-300" />
            <span className="text-xs font-medium text-zinc-300">
              Заявка за достъп до камера...
            </span>
          </div>
        )}

        {streamStatus === 'error' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 border border-red-500/25 bg-zinc-950/95 p-6 text-center backdrop-blur-md">
            <span className="rounded-full border border-red-400/30 bg-red-500/15 px-3 py-1 text-xs font-semibold text-red-300">
              Грешка при камерата
            </span>
            <p className="m-0 max-w-md text-sm text-zinc-200">{streamError}</p>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-md transition-all duration-200 hover:bg-white/20 active:scale-95"
              onClick={onRetry}
            >
              Опитай отново
            </button>
          </div>
        )}

        {streamStatus === 'active' && paused && (
          <span className="mono absolute top-5 left-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-zinc-950/75 px-3 py-1 text-[11px] font-semibold tracking-wider text-amber-300 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
            ПАУЗА
          </span>
        )}

        {showNoFaceTag && (
          <span className="mono absolute top-5 left-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-950/75 px-3 py-1 text-[11px] font-semibold tracking-wider text-zinc-200 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
            НЯМА ОТКРИТО ЛИЦЕ
          </span>
        )}

        {streamStatus === 'active' && (
          <div className="absolute right-5 bottom-5 z-20 flex items-center gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-zinc-950/75 px-3.5 py-2 text-xs font-semibold text-zinc-100 shadow-lg backdrop-blur-md transition-all duration-200 hover:border-white/30 hover:bg-zinc-900/90 active:scale-95"
              onClick={onTogglePause}
              disabled={!modelsReady}
            >
              {paused ? (
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5.14v14l11-7-11-7z" />
                </svg>
              ) : (
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                </svg>
              )}
              {paused ? 'Старт на анализа' : 'Пауза'}
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-white/[0.03] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
              paused
                ? 'border-sky-400/40 bg-sky-500/20 text-sky-100 hover:bg-sky-500/30'
                : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
            }`}
            onClick={onTogglePause}
            disabled={streamStatus !== 'active' || !modelsReady}
          >
            {paused ? 'Старт на анализа' : 'Пауза'}
          </button>

          {devices.length > 0 && (
            <select
              className="max-w-[240px] rounded-xl border border-white/15 bg-zinc-900/90 px-3 py-1.5 text-xs text-zinc-200 transition-colors duration-200 hover:border-white/30 focus:border-sky-400 focus:outline-none"
              aria-label="Избор на камера"
              value={selectedDeviceId}
              onChange={(e) => onSelectDevice(e.target.value)}
            >
              <option value="">По подразбиране</option>
              {devices.map((device, index) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.label || `Камера ${index + 1}`}
                </option>
              ))}
            </select>
          )}
        </div>

        <span className="mono tabular-nums text-xs text-zinc-400">
          {faceCount > 0 ? `Открити лица: ${faceCount}` : 'Лица: 0'}
        </span>
      </div>
    </section>
  );
}

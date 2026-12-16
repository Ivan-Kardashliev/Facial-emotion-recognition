import { formatMs } from '../utils/format';
import './StatusBar.css';

const MODEL_BADGE = {
  loading: { label: 'ЗАРЕЖДАНЕ', cls: 'status-badge--warn' },
  ready: { label: 'ГОТОВ', cls: 'status-badge--ok' },
  error: { label: 'ГРЕШКА', cls: 'status-badge--err' },
};

export function StatusBar({
  mode,
  onModeChange,
  modelStatus,
  modelLoadTimeMs,
  onReloadModels,
  systemState,
  latencyMs,
}) {
  const modelMeta = MODEL_BADGE[modelStatus] || MODEL_BADGE.loading;

  const modelDotCls =
    modelStatus === 'ready'
      ? 'bg-emerald-400'
      : modelStatus === 'error'
        ? 'bg-red-400'
        : 'bg-amber-400';

  const systemDotCls =
    systemState.tone === 'status-badge--ok'
      ? 'bg-emerald-400'
      : systemState.tone === 'status-badge--accent'
        ? 'bg-current'
        : systemState.tone === 'status-badge--err'
          ? 'bg-red-400'
          : 'bg-amber-400';

  const isModelAnimated = modelStatus === 'loading' || modelStatus === 'error';
  const isSystemAnimated =
    systemState.tone === 'status-badge--accent' ||
    systemState.tone === 'status-badge--err' ||
    systemState.label === 'КАМЕРА...' ||
    systemState.label === 'ИНИЦИАЛИЗАЦИЯ';

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-zinc-950/80 px-4 py-2.5 backdrop-blur-xl">
      <div className="flex w-full flex-wrap items-center justify-between gap-3 xl:flex-nowrap">
        <div className="flex w-full flex-wrap items-center justify-between gap-3 sm:flex-nowrap xl:w-auto xl:justify-start">
          <div className="flex shrink-0 items-center gap-2.5">
            <span
              className="inline-flex h-2.5 w-2.5 shrink-0 rounded-full shadow-[0_0_10px_var(--emotion-color)] transition-colors duration-500"
              style={{ backgroundColor: 'var(--emotion-color)' }}
              aria-hidden="true"
            />
            <h1 className="m-0 whitespace-nowrap bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-sm font-bold tracking-wide text-transparent">
              Система за разпознаване на емоции
            </h1>
          </div>

          <div
            className="inline-flex shrink-0 items-center rounded-full border border-white/10 bg-white/5 p-1 backdrop-blur-md"
            role="tablist"
            aria-label="Режим на входния източник"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'camera'}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-all duration-300 ${
                mode === 'camera'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-300 hover:bg-white/10 hover:text-white'
              }`}
              onClick={() => onModeChange('camera')}
            >
              Камера в реално време
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'image'}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-all duration-300 ${
                mode === 'image'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-300 hover:bg-white/10 hover:text-white'
              }`}
              onClick={() => onModeChange('image')}
            >
              Анализ на изображение
            </button>
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center justify-start gap-2 sm:flex-nowrap xl:w-auto xl:shrink-0 xl:justify-end">
          <div className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-zinc-400">
            <span className="whitespace-nowrap">Модел:</span>
            <span
              className={`mono inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold tracking-wider transition-all duration-300 ${modelMeta.cls}`}
            >
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                {isModelAnimated && (
                  <span
                    className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${modelDotCls}`}
                  />
                )}
                <span className={`relative inline-flex h-2 w-2 rounded-full ${modelDotCls}`} />
              </span>
              {modelMeta.label}
            </span>
            {modelStatus === 'ready' && modelLoadTimeMs !== null && (
              <span className="mono tabular-nums whitespace-nowrap text-zinc-300">
                {formatMs(modelLoadTimeMs)}
              </span>
            )}
            {modelStatus === 'error' && (
              <button
                type="button"
                className="shrink-0 whitespace-nowrap rounded-full border border-red-400/30 bg-red-500/15 px-2 py-0.5 text-[11px] font-medium text-red-200 transition-all duration-200 hover:bg-red-500/25 active:scale-95"
                onClick={onReloadModels}
              >
                Повтори
              </button>
            )}
          </div>

          <div className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-zinc-400">
            <span className="whitespace-nowrap">Статус:</span>
            <span
              className={`mono inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold tracking-wider transition-all duration-300 ${systemState.tone}`}
            >
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                {isSystemAnimated && (
                  <span
                    className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${systemDotCls}`}
                  />
                )}
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    isSystemAnimated ? 'animate-pulse' : ''
                  } ${systemDotCls}`}
                />
              </span>
              {systemState.label}
            </span>
          </div>

          <div className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-zinc-400">
            <span className="whitespace-nowrap">Скорост на обработка:</span>
            <span className="mono tabular-nums whitespace-nowrap font-medium text-zinc-200">
              {formatMs(latencyMs)}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
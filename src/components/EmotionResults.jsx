import { formatBox, formatPercent } from '../utils/format';
import { EmotionBar } from './EmotionBar';
import './EmotionResults.css';

export function EmotionResults({
  modelStatus,
  modelError,
  inferenceError,
  primaryFace,
  faceCount,
  hasAnalyzed,
  paused,
  mode,
}) {
  const renderEmptyState = () => {
    if (modelStatus === 'loading') {
      return (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-8 text-center">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-sky-400" />
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-zinc-100">Инициализация на моделите</span>
            <span className="mono text-xs text-zinc-400">Зареждане от /models...</span>
          </div>
        </div>
      );
    }

    if (modelStatus === 'error') {
      return (
        <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-4 text-xs leading-relaxed text-red-200">
          {modelError || 'Грешка при зареждане на моделите.'}
        </div>
      );
    }

    if (inferenceError) {
      return (
        <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-4 text-xs leading-relaxed text-red-200">
          {inferenceError}
        </div>
      );
    }

    if (mode === 'camera' && paused && !hasAnalyzed) {
      return (
        <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
          Анализът е на пауза. Натиснете „Старт на анализа“.
        </div>
      );
    }

    if (!hasAnalyzed) {
      return (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 text-center text-xs leading-relaxed text-zinc-300">
          {mode === 'camera'
            ? 'Изчакване на видеокадър за анализ...'
            : 'Заредете JPG или PNG изображение за анализ.'}
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dashed border-white/15 bg-white/[0.03] px-4 py-6 text-center">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-400"
          aria-hidden="true"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10h.01M9 10h.01M9.5 15a3.5 3.5 0 0 1 5 0M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" />
          </svg>
        </div>
        <div className="text-xs font-semibold text-zinc-200">Няма открито лице в текущия кадър</div>
        <p className="m-0 text-xs leading-relaxed text-zinc-400">
          Позиционирайте лицето фронтално към кадъра и осигурете равномерно осветление.
        </p>
      </div>
    );
  };

  return (
    <aside
      className="glass-card flex flex-col overflow-hidden rounded-2xl transition-all duration-500"
      data-emotion={primaryFace?.dominant?.key || undefined}
      aria-label="Резултати от разпознаването"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-3">
        <span className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
          Резултати
        </span>
        <span className="mono tabular-nums rounded-md border border-white/10 bg-black/30 px-2 py-0.5 text-xs text-zinc-400">
          {faceCount > 1 ? `Главно лице (1/${faceCount})` : `Лица: ${faceCount}`}
        </span>
      </div>

      <div className="flex flex-col gap-4 p-4">
        {!primaryFace || !primaryFace.dominant ? (
          renderEmptyState()
        ) : (
          <>
            <div
              className="dominant-card transition-all duration-500"
              data-emotion={primaryFace.dominant.key}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold tracking-widest text-zinc-400 uppercase">
                  Доминираща емоция
                </span>
                <span className="dominant-badge mono inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase transition-all duration-300">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: 'var(--emotion-color)' }}
                    aria-hidden="true"
                  />
                  {primaryFace.dominant.key}
                </span>
              </div>

              <div className="mt-2.5 flex items-baseline justify-between gap-3">
                <span className="text-2xl font-bold tracking-tight text-white transition-colors duration-300">
                  {primaryFace.dominant.label}
                </span>
                <span
                  className="mono tabular-nums text-2xl font-bold transition-colors duration-300"
                  style={{ color: 'var(--emotion-color)' }}
                >
                  {formatPercent(primaryFace.dominant.probability)}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-1.5 border-t border-white/10 pt-3 text-xs">
                <div className="flex items-center justify-between gap-2 text-zinc-400">
                  <span>Увереност на детектора</span>
                  <span className="mono tabular-nums text-zinc-200">{formatPercent(primaryFace.score)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-zinc-400">
                  <span>Рамка (px)</span>
                  <span className="mono tabular-nums text-zinc-200">{formatBox(primaryFace.box)}</span>
                </div>
              </div>
            </div>

            <div>
              <h2 className="m-0 mb-2 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                Разпределение по класове
              </h2>
              <div className="flex flex-col gap-1">
                {primaryFace.distribution.map((item, idx) => (
                  <EmotionBar
                    key={item.key}
                    emotionKey={item.key}
                    label={item.label}
                    probability={item.probability}
                    isDominant={idx === 0}
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

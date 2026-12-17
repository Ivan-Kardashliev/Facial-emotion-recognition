import { formatPercent } from '../utils/format';
import './EmotionBar.css';

export function EmotionBar({ emotionKey, label, probability, isDominant }) {
  const widthPercent = `${Math.max(0, Math.min(100, probability * 100)).toFixed(2)}%`;

  return (
    <div
      data-emotion={emotionKey}
      className={`emotion-bar transition-all duration-300 ${
        isDominant ? 'emotion-bar--dominant' : 'hover:bg-white/[0.04]'
      }`}
    >
      <span
        className={`truncate text-xs transition-colors duration-300 sm:text-[13px] ${
          isDominant ? 'font-semibold text-white' : 'text-zinc-400'
        }`}
      >
        {label}
      </span>
      <div className="emotion-bar__track" aria-hidden="true">
        <div
          className="emotion-bar__fill transition-all duration-300 ease-out"
          style={{ width: widthPercent }}
        />
      </div>
      <span
        className={`mono tabular-nums text-right text-xs transition-colors duration-300 ${
          isDominant ? 'font-semibold text-white' : 'text-zinc-300'
        }`}
      >
        {formatPercent(probability)}
      </span>
    </div>
  );
}

export function formatPercent(probability, decimals = 1) {
  const num = Number(probability);
  if (!Number.isFinite(num)) return '0.0%';
  return `${(num * 100).toFixed(decimals)}%`;
}

export function formatMs(ms) {
  const num = Number(ms);
  if (!Number.isFinite(num) || num < 0) return '—';
  return `${Math.round(num)} ms`;
}

export function formatBox(box) {
  if (!box) return '—';
  const x = Math.round(box.x);
  const y = Math.round(box.y);
  const w = Math.round(box.width);
  const h = Math.round(box.height);
  return `x:${x} y:${y} w:${w} h:${h}`;
}

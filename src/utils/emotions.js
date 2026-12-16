export const EMOTION_LABELS = {
  neutral: 'Неутрално',
  happy: 'Радост',
  sad: 'Тъга',
  angry: 'Гняв',
  fearful: 'Страх',
  disgusted: 'Отвращение',
  surprised: 'Изненада',
};

const EMOTION_KEYS = Object.keys(EMOTION_LABELS);

export function normalizeExpressions(expressions) {
  if (!expressions || typeof expressions !== 'object') {
    return { dominant: null, distribution: [] };
  }

  const rawItems = EMOTION_KEYS.map((key) => {
    const val = Number(expressions[key]);
    const probability = Number.isFinite(val) ? Math.max(0, Math.min(1, val)) : 0;
    return {
      key,
      label: EMOTION_LABELS[key],
      probability,
    };
  });

  const sum = rawItems.reduce((acc, item) => acc + item.probability, 0);
  const distribution = rawItems
    .map((item) => ({
      ...item,
      probability: sum > 0 ? item.probability / sum : 0,
    }))
    .sort((a, b) => b.probability - a.probability);

  return {
    dominant: distribution[0] || null,
    distribution,
  };
}

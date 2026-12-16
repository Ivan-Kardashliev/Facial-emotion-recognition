const ACCEPTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png']);
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

export function classifyCameraError(err) {
  if (!err) return 'Неизвестна грешка при достъп до камерата.';

  const name = err.name || '';
  switch (name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
      return 'Достъпът до камерата е отказан. Разрешете камерата от настройките на браузъра.';
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return 'Не е открита свързана видеокамера на това устройство.';
    case 'NotReadableError':
    case 'TrackStartError':
      return 'Камерата е заета от друго приложение или не може да бъде стартирана.';
    case 'OverconstrainedError':
      return 'Избраната камера не поддържа изисканата резолюция.';
    case 'SecurityError':
      return 'Достъпът до камерата изисква защитена среда (HTTPS или localhost).';
    default:
      return err.message || 'Неуспешно стартиране на видеопотока.';
  }
}

export function classifyModelError(err) {
  if (!err) return 'Неуспешно зареждане на моделите за разпознаване.';
  const message = String(err.message || err);

  if (message.includes('HTTP') || message.includes('JSON') || message.includes('404')) {
    return `Липсващи или повредени файлове на модела в /models (${message}).`;
  }
  return `Грешка при инициализация на моделите: ${message}`;
}

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'Не е избран файл.' };
  }

  const hasValidMime = ACCEPTED_IMAGE_TYPES.has(file.type);
  const lowerName = (file.name || '').toLowerCase();
  const hasValidExt = lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || lowerName.endsWith('.png');

  if (!hasValidMime && !hasValidExt) {
    return {
      valid: false,
      error: `Неподдържан файлов формат (${file.type || 'неизвестен'}). Поддържат се само JPG и PNG.`,
    };
  }

  if (file.size === 0) {
    return { valid: false, error: 'Избраният файл е празен.' };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return { valid: false, error: 'Файлът надвишава максималния размер от 15 MB.' };
  }

  return { valid: true, error: null };
}

import { useCallback, useEffect, useState } from 'react';
import { loadModels } from '../services/faceService';
import { classifyModelError } from '../utils/errors';

export function useFaceModels() {
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [loadTimeMs, setLoadTimeMs] = useState(null);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    const start = performance.now();
    try {
      await loadModels();
      setLoadTimeMs(performance.now() - start);
      setStatus('ready');
    } catch (err) {
      setError(classifyModelError(err));
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { status, error, loadTimeMs, reload: load };
}

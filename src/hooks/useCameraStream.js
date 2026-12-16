import { useCallback, useEffect, useRef, useState } from 'react';
import { classifyCameraError } from '../utils/errors';

export function useCameraStream(videoRef, enabled) {
  const streamRef = useRef(null);
  const [streamStatus, setStreamStatus] = useState('idle');
  const [error, setError] = useState(null);
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [resolution, setResolution] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const stopStream = useCallback(() => {
    // Пълно спиране на всички активни видео писти и откачане от <video> за освобождаване на хардуерната камера
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setResolution(null);
  }, [videoRef]);

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      const cameras = list.filter((d) => d.kind === 'videoinput');
      setDevices(cameras);
    } catch {
      // Игнорира се при ограничен достъп до enumerateDevices
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      stopStream();
      setStreamStatus('idle');
      setError(null);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setStreamStatus('error');
      setError('Браузърът не поддържа getUserMedia API или страницата не е в защитена среда.');
      return;
    }

    let cancelled = false;
    setStreamStatus('requesting');
    setError(null);

    const videoConstraints = selectedDeviceId
      ? { deviceId: { exact: selectedDeviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
      : { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } };

    navigator.mediaDevices
      .getUserMedia({ video: videoConstraints, audio: false })
      .then(async (mediaStream) => {
        // Ако компонентът е демонтиран или режимът е сменен по време на заявката, потокът се освобождава веднага
        if (cancelled) {
          mediaStream.getTracks().forEach((track) => track.stop());
          return;
        }

        stopStream();
        streamRef.current = mediaStream;

        const videoEl = videoRef.current;
        if (videoEl) {
          videoEl.srcObject = mediaStream;
          await videoEl.play().catch(() => {});
          if (!cancelled && videoEl.videoWidth > 0) {
            setResolution({ width: videoEl.videoWidth, height: videoEl.videoHeight });
          }
        }

        if (!cancelled) {
          setStreamStatus('active');
          refreshDevices();
        }
      })
      .catch((err) => {
        if (cancelled) return;
        stopStream();
        setStreamStatus('error');
        setError(classifyCameraError(err));
      });

    window.addEventListener('pagehide', stopStream);

    return () => {
      cancelled = true;
      window.removeEventListener('pagehide', stopStream);
      stopStream();
    };
  }, [enabled, selectedDeviceId, attempt, videoRef, stopStream, refreshDevices]);

  const retry = useCallback(() => {
    setAttempt((n) => n + 1);
  }, []);

  const handleVideoMetadata = useCallback(() => {
    const videoEl = videoRef.current;
    if (videoEl && videoEl.videoWidth > 0) {
      setResolution({ width: videoEl.videoWidth, height: videoEl.videoHeight });
    }
  }, [videoRef]);

  return {
    streamStatus,
    error,
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    resolution,
    retry,
    handleVideoMetadata,
  };
}

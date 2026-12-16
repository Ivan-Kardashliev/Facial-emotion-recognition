import { useCallback, useMemo, useRef, useState } from 'react';
import { CameraFeed } from './components/CameraFeed';
import { EmotionResults } from './components/EmotionResults';
import { ImageUpload } from './components/ImageUpload';
import { StatusBar } from './components/StatusBar';
import { useCameraStream } from './hooks/useCameraStream';
import { useEmotionDetector } from './hooks/useEmotionDetector';
import { useFaceModels } from './hooks/useFaceModels';
import './App.css';

export function App() {
  const [mode, setMode] = useState('camera');
  const [paused, setPaused] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const {
    status: modelStatus,
    error: modelError,
    loadTimeMs: modelLoadTimeMs,
    reload: reloadModels,
  } = useFaceModels();

  const modelsReady = modelStatus === 'ready';

  const {
    streamStatus,
    error: streamError,
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    resolution,
    retry: retryCamera,
    handleVideoMetadata,
  } = useCameraStream(videoRef, mode === 'camera');

  const {
    faces,
    primaryFace,
    hasAnalyzed,
    latencyMs,
    inferenceError,
    analyzeImage,
    redrawOverlay,
    reset: resetDetector,
  } = useEmotionDetector({
    mode,
    modelsReady,
    videoRef,
    canvasRef,
    streamActive: streamStatus === 'active',
    paused,
  });

  const handleModeChange = useCallback(
    (nextMode) => {
      if (nextMode === mode) return;
      setPaused(false);
      resetDetector();
      setMode(nextMode);
    },
    [mode, resetDetector]
  );

  const handleDeviceChange = useCallback(
    (deviceId) => {
      resetDetector();
      setSelectedDeviceId(deviceId);
    },
    [resetDetector, setSelectedDeviceId]
  );

  const handleTogglePause = useCallback(() => {
    setPaused((p) => !p);
  }, []);

  const handleCameraResize = useCallback(() => {
    redrawOverlay(videoRef.current, canvasRef.current);
  }, [redrawOverlay]);

  const systemState = useMemo(() => {
    if (modelStatus === 'loading') {
      return { label: 'ИНИЦИАЛИЗАЦИЯ', tone: 'status-badge--warn' };
    }
    if (modelStatus === 'error') {
      return { label: 'ГРЕШКА МОДЕЛ', tone: 'status-badge--err' };
    }
    if (mode === 'camera') {
      if (streamStatus === 'error') {
        return { label: 'ОТКАЗ КАМЕРА', tone: 'status-badge--err' };
      }
      if (streamStatus === 'requesting') {
        return { label: 'КАМЕРА...', tone: 'status-badge--warn' };
      }
      if (paused) {
        return { label: 'ПАУЗА', tone: 'status-badge--warn' };
      }
    }
    if (hasAnalyzed && faces.length === 0) {
      return { label: 'НЯМА ЛИЦЕ', tone: 'status-badge--warn' };
    }
    if (faces.length > 0) {
      return { label: 'ОТКРИТО ЛИЦЕ', tone: 'status-badge--accent' };
    }
    return { label: 'ГОТОВ', tone: 'status-badge--ok' };
  }, [modelStatus, mode, streamStatus, paused, hasAnalyzed, faces.length]);

  const activeEmotion = primaryFace?.dominant?.key || undefined;

  return (
    <div
      className="app-shell relative min-h-screen overflow-x-hidden bg-zinc-950 text-zinc-100"
      data-emotion={activeEmotion}
    >
      <div
        className="ai-grid-bg pointer-events-none fixed inset-0 opacity-45"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-15%,rgba(255,255,255,0.04),transparent)]"
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none fixed -top-32 left-1/4 h-[420px] w-[420px] rounded-full blur-3xl transition-all duration-500 ${
          activeEmotion ? 'opacity-55 scale-100' : 'opacity-20 scale-95'
        }`}
        style={{ background: 'radial-gradient(circle, var(--emotion-glow) 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none fixed -bottom-32 right-1/4 h-[380px] w-[380px] rounded-full blur-3xl transition-all duration-500 ${
          activeEmotion ? 'opacity-45 scale-100' : 'opacity-15 scale-90'
        }`}
        style={{ background: 'radial-gradient(circle, var(--emotion-glow) 0%, transparent 72%)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <StatusBar
          mode={mode}
          onModeChange={handleModeChange}
          modelStatus={modelStatus}
          modelLoadTimeMs={modelLoadTimeMs}
          onReloadModels={reloadModels}
          systemState={systemState}
          latencyMs={latencyMs}
        />

        {modelStatus === 'error' && (
          <div
            className="app-banner-error px-4 py-2.5 text-sm font-medium backdrop-blur-md transition-all duration-300"
            role="alert"
          >
            {modelError}
          </div>
        )}

        <main className="app-workspace gap-4 p-3 sm:gap-5 sm:p-5">
          {mode === 'camera' ? (
            <CameraFeed
              videoRef={videoRef}
              canvasRef={canvasRef}
              streamStatus={streamStatus}
              streamError={streamError}
              devices={devices}
              selectedDeviceId={selectedDeviceId}
              onSelectDevice={handleDeviceChange}
              resolution={resolution}
              onRetry={retryCamera}
              onVideoMetadata={handleVideoMetadata}
              paused={paused}
              onTogglePause={handleTogglePause}
              modelsReady={modelsReady}
              hasAnalyzed={hasAnalyzed}
              faceCount={faces.length}
              onResize={handleCameraResize}
            />
          ) : (
            <ImageUpload
              canvasRef={canvasRef}
              modelsReady={modelsReady}
              hasAnalyzed={hasAnalyzed}
              faceCount={faces.length}
              onAnalyzeImage={analyzeImage}
              onResize={redrawOverlay}
              onResetResults={resetDetector}
            />
          )}

          <EmotionResults
            modelStatus={modelStatus}
            modelError={modelError}
            inferenceError={inferenceError}
            primaryFace={primaryFace}
            faceCount={faces.length}
            hasAnalyzed={hasAnalyzed}
            paused={paused}
            mode={mode}
          />
        </main>
      </div>
    </div>
  );
}

export default App;

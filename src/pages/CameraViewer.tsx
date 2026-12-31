import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageBackdrop } from '@/components/layout/PageBackdrop';
import { useCameraStore } from '@/stores/cameraStore';
import type { Camera } from '@/types/camera';

export const CameraViewer = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const cameraId = urlParams.get('camera');
  const { cameras, settings } = useCameraStore();
  const [camera, setCamera] = useState<Camera | null>(null);
  const threshold = settings?.noiseThreshold || 65;

  useEffect(() => {
    if (cameraId) {
      const foundCamera = cameras.find((c) => c.id === cameraId);
      setCamera(foundCamera || null);
    }
  }, [cameraId, cameras]);

  const goHome = () => {
    window.location.href = '/';
  };

  if (!cameraId) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#070b09] px-6">
        <PageBackdrop />
        <div className="dw-surface relative z-10 w-full max-w-md rounded-3xl p-8 text-center">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/35 bg-red-500/10">
            <AlertCircle className="h-6 w-6 text-red-400" />
          </div>
          <h1 className="mb-2 text-2xl font-semibold tracking-tight text-white">
            Invalid Camera Link
          </h1>
          <p className="mb-6 text-sm text-zinc-400">
            No camera identifier was included in this URL.
          </p>
          <Button
            onClick={goHome}
            className="h-10 gap-2 bg-white px-5 text-black hover:bg-zinc-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Button>
        </div>
      </div>
    );
  }

  if (!camera) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#070b09] px-6">
        <PageBackdrop />
        <div className="dw-surface relative z-10 w-full max-w-md rounded-3xl p-8 text-center">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-500/35 bg-amber-500/10">
            <AlertCircle className="h-6 w-6 text-amber-400" />
          </div>
          <h1 className="mb-2 text-2xl font-semibold tracking-tight text-white">
            Camera Not Found
          </h1>
          <p className="mb-6 text-sm text-zinc-400">
            This camera feed does not exist or has been disconnected from the console.
          </p>
          <Button
            onClick={goHome}
            className="h-10 gap-2 bg-white px-5 text-black hover:bg-zinc-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Button>
        </div>
      </div>
    );
  }

  const dbColor =
    camera.currentDecibel >= threshold
      ? 'text-red-400'
      : camera.currentDecibel >= threshold - 10
        ? 'text-amber-400'
        : 'text-emerald-400';

  const dbBorder =
    camera.currentDecibel >= threshold
      ? 'border-red-500/45'
      : camera.currentDecibel >= threshold - 10
        ? 'border-amber-500/40'
        : 'border-emerald-500/35';

  return (
    <div className="flex min-h-screen flex-col bg-[#070b09]">
      {/* Glass Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#070b09]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h1 className="truncate text-base font-semibold tracking-tight text-white sm:text-lg">
                {camera.name}
              </h1>
              {camera.isActive && (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                  <Radio className="h-3 w-3 animate-pulse" />
                  LIVE
                </span>
              )}
            </div>
            <p className="truncate text-xs text-zinc-400">{camera.location}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={goHome}
            className="h-9 shrink-0 gap-2 whitespace-nowrap border-white/10 bg-white/[0.04] px-4 text-zinc-200 hover:border-emerald-500/40 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </Button>
        </div>
      </header>

      {/* Full-screen camera view */}
      <div className="relative flex-1 bg-black">
        {camera.sourceType === 'webcam' ? (
          <video
            autoPlay
            playsInline
            muted={false}
            className="h-full w-full object-contain"
            ref={(el) => {
              if (el && !el.srcObject) {
                navigator.mediaDevices
                  .getUserMedia({ video: true, audio: true })
                  .then((stream) => {
                    el.srcObject = stream;
                  })
                  .catch(console.error);
              }
            }}
          />
        ) : camera.sourceType === 'demo' ? (
          <img
            src="https://images.unsplash.com/photo-1558002038-1055907df827?w=1920&q=80"
            alt={camera.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain"
          />
        ) : (
          <video
            autoPlay
            playsInline
            muted={false}
            src={camera.streamUrl}
            className="h-full w-full object-contain"
          />
        )}

        {/* Current decibel card */}
        <div
          className={`absolute bottom-5 left-5 rounded-2xl border bg-[#070b09]/85 px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl ${dbBorder}`}
        >
          <div className="mb-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            Audio Level · Threshold {threshold} dB
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className={`font-mono text-3xl font-semibold tabular-nums ${dbColor}`}>
              {camera.currentDecibel}
            </span>
            <span className="font-mono text-sm text-zinc-400">dB</span>
          </div>
        </div>
      </div>
    </div>
  );
};

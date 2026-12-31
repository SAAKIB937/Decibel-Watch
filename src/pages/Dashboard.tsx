import { Activity, Bell, Camera, Mic, MicOff } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { PageBackdrop } from '@/components/layout/PageBackdrop';
import { CameraCard } from '@/components/features/CameraCard';
import { AlertPanel } from '@/components/features/AlertPanel';
import { AddCameraDialog } from '@/components/features/AddCameraDialog';
import { RegisterVehicleDialog } from '@/components/features/RegisterVehicleDialog';
import { SettingsDialog } from '@/components/features/SettingsDialog';
import { DownloadReportButton } from '@/components/features/DownloadReportButton';
import { StatsCard } from '@/components/features/StatsCard';
import { useCameraStore } from '@/stores/cameraStore';
import { useAudioAnalysis } from '@/hooks/useAudioAnalysis';

interface DashboardProps {
  onBackToLanding?: () => void;
  onOpenLogin?: () => void;
}

export const Dashboard = ({ onBackToLanding, onOpenLogin }: DashboardProps = {}) => {
  const { cameras, alerts, settings } = useCameraStore();
  const activeCameras = cameras.filter((cam) => cam.isActive);
  const unacknowledgedAlerts = alerts.filter((a) => !a.acknowledged);

  // Enable real-time high-speed audio analysis
  const { isMicConnected, currentMicDb, micError } = useAudioAnalysis(cameras);

  const threshold = settings.noiseThreshold || 65;
  const displayDb = currentMicDb !== null ? currentMicDb : 32.0;
  const isExceeded = displayDb >= threshold;
  const isElevated = !isExceeded && displayDb >= threshold - 10;

  return (
    <div className="relative min-h-screen bg-[#070b09] text-foreground">
      <PageBackdrop />

      <div className="relative z-10">
        <Header onBackToLanding={onBackToLanding} onOpenLogin={onOpenLogin} />

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          {/* Page Intro & Primary Actions */}
          <div className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Monitoring{' '}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 bg-clip-text text-transparent">
                  Console
                </span>
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-zinc-400">
                <span className="tabular-nums">{activeCameras.length} active camera{activeCameras.length !== 1 ? 's' : ''}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Threshold {threshold} dB</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{unacknowledgedAlerts.length} open alert{unacknowledgedAlerts.length !== 1 ? 's' : ''}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <DownloadReportButton className="md:hidden" />
              <div className="sm:hidden">
                <SettingsDialog />
              </div>
              <RegisterVehicleDialog />
              <AddCameraDialog />
            </div>
          </div>

          {/* Stats Overview */}
          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatsCard
              title="Active Cameras"
              value={activeCameras.length}
              icon={Camera}
              accent="emerald"
            />
            <StatsCard
              title="Unacknowledged Alerts"
              value={unacknowledgedAlerts.length}
              icon={Bell}
              accent={unacknowledgedAlerts.length > 0 ? 'red' : 'emerald'}
            />
            <StatsCard
              title="Acoustic Status"
              value={isExceeded ? 'ALERT' : isElevated ? 'ELEVATED' : 'NOMINAL'}
              icon={Activity}
              accent={isExceeded ? 'red' : isElevated ? 'amber' : 'emerald'}
            />
          </div>

          {/* Live Phone Microphone Sensing & Fast SPL Strip */}
          <div className="dw-surface mb-8 flex flex-col items-stretch justify-between gap-5 p-4 sm:p-5 md:flex-row md:items-center">
            <div className="flex items-start gap-3.5 md:items-center">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                  isMicConnected
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400'
                    : 'border-red-500/35 bg-red-500/10 text-red-400'
                }`}
              >
                {isMicConnected ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-white">
                    Device Microphone Sensing
                  </span>
                  <span className="text-zinc-500" aria-hidden="true">·</span>
                  <span
                    className={`font-mono text-xs ${
                      isMicConnected ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {isMicConnected ? 'Live input active' : 'Access required'}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-400">
                  {isMicConnected
                    ? 'Capturing live audio spectrum in real time for connected cameras.'
                    : micError || 'Allow browser microphone access to route live audio to all feeds.'}
                </p>
              </div>
            </div>

            {/* Instant Level Meter */}
            <div className="w-full rounded-xl border border-white/[0.08] bg-black/50 p-3.5 md:w-72 shrink-0">
              <div className="mb-2 flex items-baseline justify-between font-mono text-xs">
                <span className="text-zinc-400">Live SPL</span>
                <span
                  className={`text-sm font-bold tabular-nums ${
                    isExceeded
                      ? 'text-red-400'
                      : isElevated
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                  }`}
                >
                  {displayDb.toFixed(1)} dB
                </span>
              </div>

              <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white/70"
                  style={{
                    left: `${Math.min(100, Math.max(0, ((threshold - 30) / 75) * 100))}%`,
                  }}
                  title={`Threshold: ${threshold} dB`}
                />
                <div
                  className={`h-full transition-all duration-100 ${
                    isExceeded
                      ? 'bg-red-500'
                      : isElevated
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                  style={{
                    width: `${Math.min(100, Math.max(4, ((displayDb - 30) / 75) * 100))}%`,
                  }}
                />
              </div>

              <div className="mt-1.5 flex justify-between font-mono text-[10px] text-zinc-500 tabular-nums">
                <span>30 dB</span>
                <span>Limit {threshold} dB</span>
                <span>105 dB</span>
              </div>
            </div>
          </div>

          {/* Main Grid: Camera Feeds + Alert Panel */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Camera Grid */}
            <div className="space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold tracking-tight text-white">Live Camera Feeds</h2>
                <span className="font-mono text-xs text-zinc-400 tabular-nums">
                  {cameras.length} connected
                </span>
              </div>

              {cameras.length === 0 ? (
                <div className="dw-surface flex min-h-[380px] flex-col items-center justify-center border-dashed border-white/15 p-8 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                    <Camera className="h-7 w-7" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-white">No Cameras Connected</h3>
                  <p className="mb-6 max-w-md text-sm text-zinc-400">
                    Connect your first RTSP stream, mobile camera, or webcam to monitor live decibel levels and alerts.
                  </p>
                  <AddCameraDialog />
                </div>
              ) : (
                <div className="grid auto-rows-[220px] grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
                  {cameras.map((camera) => (
                    <CameraCard key={camera.id} camera={camera} />
                  ))}
                </div>
              )}
            </div>

            {/* Alert Panel */}
            <div className="lg:col-span-1">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold tracking-tight text-white">Incident Feed</h2>
                <span className="font-mono text-xs text-zinc-400 tabular-nums">
                  {alerts.length} total
                </span>
              </div>
              <div className="h-[520px] lg:h-[calc(100%-2.75rem)]">
                <AlertPanel />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

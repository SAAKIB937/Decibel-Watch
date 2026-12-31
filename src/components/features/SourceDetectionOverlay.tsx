import { useEffect, useState } from 'react';
import { X, User, Car as CarIcon, AlertCircle, HelpCircle, CheckCircle2, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { DetectedSource, DetectedVehicle } from '@/types/vehicle';
import { useVehicleStore } from '@/stores/vehicleStore';

interface SourceDetectionOverlayProps {
  detection: DetectedSource | DetectedVehicle | null;
  onClose: () => void;
}

export const SourceDetectionOverlay = ({
  detection,
  onClose,
}: SourceDetectionOverlayProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const { findVehicleByPlate } = useVehicleStore();

  useEffect(() => {
    setIsVisible(Boolean(detection));
  }, [detection]);

  if (!detection || !isVisible) return null;

  const isSourceObj = 'sourceType' in detection;
  const sourceType = isSourceObj ? detection.sourceType : 'vehicle';
  const label = isSourceObj ? detection.label : (detection as DetectedVehicle).numberPlate;
  const confidence = detection.confidence;
  const boundingBox = detection.boundingBox;

  const numberPlate = !isSourceObj
    ? (detection as DetectedVehicle).numberPlate
    : (detection as DetectedSource).numberPlate;
  const matchedVehicle = !isSourceObj
    ? (detection as DetectedVehicle).matchedVehicle || findVehicleByPlate(numberPlate || '')
    : (detection as DetectedSource).matchedVehicle ||
      (numberPlate ? findVehicleByPlate(numberPlate) : undefined);

  const isRegisteredAkib = label.toLowerCase() === 'akib';

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {/* Bounding Box */}
      <div
        className="pointer-events-none absolute rounded-xl border-2 border-red-400/90 transition-all duration-300"
        style={{
          left: `${boundingBox.x}%`,
          top: `${boundingBox.y}%`,
          width: `${boundingBox.width}%`,
          height: `${boundingBox.height}%`,
          boxShadow: '0 0 24px rgba(239, 68, 68, 0.5), inset 0 0 18px rgba(239, 68, 68, 0.14)',
        }}
      >
        {/* Label Tag */}
        <div className="absolute -top-8 left-0 flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-400/60 bg-red-600/95 px-2.5 py-1 font-mono text-[11px] font-semibold text-white shadow-lg backdrop-blur-sm">
          {sourceType === 'human' && <User className="h-3.5 w-3.5 text-white" />}
          {sourceType === 'vehicle' && <CarIcon className="h-3.5 w-3.5 text-white" />}
          {sourceType === 'unidentified' && <HelpCircle className="h-3.5 w-3.5 text-white" />}
          <span className="uppercase tracking-wide">{label}</span>
          <span className="ml-1 inline-flex items-center gap-1 rounded bg-black/35 px-1.5 py-0.5 text-[10px] font-medium">
            <Volume2 className="h-2.5 w-2.5" />
            Spike
          </span>
        </div>
      </div>

      {/* Floating Info Card */}
      <Card className="pointer-events-auto absolute bottom-24 right-3 w-72 rounded-2xl border border-red-500/45 bg-[#0c120f]/95 shadow-[0_18px_50px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
        <div className="p-3.5">
          <div className="mb-3 flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/15">
                {sourceType === 'human' ? (
                  <User className="h-4 w-4 text-red-400" />
                ) : sourceType === 'vehicle' ? (
                  <CarIcon className="h-4 w-4 text-red-400" />
                ) : (
                  <HelpCircle className="h-4 w-4 text-red-400" />
                )}
              </div>
              <div className="min-w-0">
                <h3 className="flex items-center gap-1.5 truncate text-sm font-semibold leading-tight text-white">
                  {label}
                  {isRegisteredAkib && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                </h3>
                <p className="font-mono text-[11px] tabular-nums text-zinc-400">
                  {confidence}% confidence
                </p>
              </div>
            </div>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7 rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
              onClick={onClose}
              aria-label="Dismiss detection"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>

          {sourceType === 'human' && (
            <div className="space-y-2 rounded-xl border border-white/[0.08] bg-black/45 p-2.5 text-xs">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-1.5">
                <span className="text-zinc-400">Category</span>
                <span className="font-medium text-white">Human</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Identity</span>
                <span className={isRegisteredAkib ? 'font-medium text-emerald-400' : 'font-medium text-amber-400'}>
                  {isRegisteredAkib ? 'Registered (Akib)' : 'Unverified Person'}
                </span>
              </div>
            </div>
          )}

          {sourceType === 'unidentified' && (
            <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-2.5 text-xs">
              <div className="flex items-center gap-1.5 font-medium text-amber-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>Unidentified Source</span>
              </div>
              <p className="text-[11px] leading-relaxed text-zinc-400">
                Decibel spike detected with no matching vehicle or registered face in frame.
              </p>
            </div>
          )}

          {sourceType === 'vehicle' && matchedVehicle && (
            <div className="space-y-1.5 rounded-xl border border-white/[0.08] bg-black/45 p-2.5 text-xs">
              <div className="border-b border-white/[0.06] pb-1 font-mono text-sm font-semibold text-white">
                {matchedVehicle.numberPlate}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Owner</span>
                <span className="font-medium text-zinc-200">{matchedVehicle.ownerName}</span>
              </div>
              {matchedVehicle.ownerContact && (
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Contact</span>
                  <span className="font-mono text-zinc-200">{matchedVehicle.ownerContact}</span>
                </div>
              )}
            </div>
          )}

          <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[11px] text-zinc-500">
            <span>Event logged</span>
            <Button
              size="sm"
              variant="outline"
              className="h-7 rounded-full border-white/10 bg-white/[0.04] px-3 text-[11px] text-zinc-200 hover:border-emerald-500/40 hover:text-white"
              onClick={onClose}
            >
              Dismiss
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export const VehicleDetectionOverlay = SourceDetectionOverlay;

import { useState } from 'react';
import { Settings as SettingsIcon, Volume2, ShieldAlert, Sliders, Check, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { useCameraStore } from '@/stores/cameraStore';
import { useToast } from '@/hooks/use-toast';

const PRESETS = [
  { label: 'Very Low', detail: 'Whisper', value: 30 },
  { label: 'Quiet Room', detail: 'Indoor', value: 50 },
  { label: 'Standard', detail: 'City street', value: 65 },
  { label: 'High Spike', detail: 'Traffic horn', value: 85 },
];

export const SettingsDialog = () => {
  const { settings, updateSettings, cameras } = useCameraStore();
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const handleThresholdChange = (values: number[]) => {
    updateSettings({ noiseThreshold: values[0] });
  };

  const handleSensitivityChange = (values: number[]) => {
    updateSettings({ sensitivity: values[0] });
  };

  const applyPreset = (threshold: number) => {
    updateSettings({ noiseThreshold: threshold });
    toast({
      title: 'Threshold Preset Applied',
      description: `Noise alert threshold updated to ${threshold} dB.`,
    });
  };

  const handleResetDefaults = () => {
    updateSettings({
      noiseThreshold: 65,
      sensitivity: 1.0,
      enableSimulatedNoise: true,
      webcamAutoDetectOnNoise: true,
    });
    toast({
      title: 'Settings Reset',
      description: 'Restored default noise detection settings (65 dB threshold).',
    });
  };

  const maxCurrentDb =
    cameras.length > 0 ? Math.max(...cameras.map((c) => c.currentDecibel || 0)) : 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-9 shrink-0 gap-2 whitespace-nowrap border-white/10 bg-white/[0.04] px-3.5 text-zinc-200 hover:border-emerald-500/40 hover:bg-white/[0.07] hover:text-white"
        >
          <SettingsIcon className="h-3.5 w-3.5 text-emerald-400" />
          <span>Settings</span>
          <span className="border-l border-white/10 pl-2 font-mono text-xs tabular-nums text-emerald-400">
            {settings.noiseThreshold} dB
          </span>
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
              <Sliders className="h-4 w-4 text-emerald-400" />
            </span>
            Acoustic Thresholds & Sensitivity
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Tune live decibel alert thresholds, microphone gain, and automated frame triggers.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Main Noise Threshold Slider */}
          <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-black/40 p-4">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2 text-sm font-medium text-white">
                <Volume2 className="h-4 w-4 text-emerald-400" />
                Noise Alert Threshold
              </Label>
              <span className="font-mono text-2xl font-semibold tabular-nums text-emerald-400">
                {settings.noiseThreshold}
                <span className="ml-1 text-xs font-normal text-zinc-400">dB</span>
              </span>
            </div>

            <Slider
              value={[settings.noiseThreshold]}
              onValueChange={handleThresholdChange}
              min={30}
              max={100}
              step={1}
              className="py-2"
            />

            <div className="flex justify-between font-mono text-[11px] text-zinc-500">
              <span>30 dB Quiet</span>
              <span>65 dB Default</span>
              <span>100 dB Loud</span>
            </div>

            {/* Threshold Visual Meter */}
            <div className="border-t border-white/[0.06] pt-3">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-zinc-400">Peak active reading</span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    maxCurrentDb >= settings.noiseThreshold ? 'text-red-400' : 'text-emerald-400'
                  }`}
                >
                  {maxCurrentDb} dB ·{' '}
                  {maxCurrentDb >= settings.noiseThreshold ? 'Above threshold' : 'Normal'}
                </span>
              </div>
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="absolute bottom-0 top-0 z-10 w-0.5 bg-white"
                  style={{ left: `${((settings.noiseThreshold - 30) / 70) * 100}%` }}
                  title={`Threshold: ${settings.noiseThreshold} dB`}
                />
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    maxCurrentDb >= settings.noiseThreshold
                      ? 'bg-gradient-to-r from-amber-400 to-red-500'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-300'
                  }`}
                  style={{
                    width: `${Math.min(100, Math.max(0, ((maxCurrentDb - 30) / 70) * 100))}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Environment Presets */}
          <div className="space-y-2.5">
            <Label className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Environment Presets
            </Label>
            <div className="grid grid-cols-2 gap-2.5">
              {PRESETS.map((preset) => {
                const isActive = settings.noiseThreshold === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => applyPreset(preset.value)}
                    className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                      isActive
                        ? 'border-emerald-400/60 bg-emerald-500/15 text-white'
                        : 'border-white/[0.08] bg-black/35 text-zinc-300 hover:border-emerald-500/35 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-medium">{preset.label}</p>
                      <p className="text-[11px] text-zinc-500">{preset.detail}</p>
                    </div>
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        isActive ? 'text-emerald-400' : 'text-zinc-400'
                      }`}
                    >
                      {preset.value} dB
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Audio Sensitivity */}
          <div className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-black/30 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label className="text-sm font-medium text-white">Microphone Sensitivity</Label>
                <p className="text-xs text-zinc-500">Gain multiplier for device microphone input</p>
              </div>
              <span className="font-mono text-sm font-semibold tabular-nums text-emerald-400">
                {settings.sensitivity.toFixed(1)}x
              </span>
            </div>
            <Slider
              value={[settings.sensitivity]}
              onValueChange={handleSensitivityChange}
              min={0.5}
              max={2.0}
              step={0.1}
            />
          </div>

          {/* Toggles */}
          <div className="space-y-4 border-t border-white/[0.08] pt-4">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label className="text-sm font-medium text-white">
                  Auto-detect source on threshold breach
                </Label>
                <p className="text-xs text-zinc-500">
                  Show bounding box and source details when audio meets or exceeds{' '}
                  <span className="font-mono tabular-nums text-zinc-300">
                    {settings.noiseThreshold} dB
                  </span>
                  .
                </p>
              </div>
              <Switch
                checked={settings.webcamAutoDetectOnNoise}
                onCheckedChange={(checked) =>
                  updateSettings({ webcamAutoDetectOnNoise: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label className="flex items-center gap-1.5 text-sm font-medium text-white">
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                  Demo stream fluctuation
                </Label>
                <p className="text-xs text-zinc-500">
                  Generate periodic acoustic spikes on demo cameras for testing.
                </p>
              </div>
              <Switch
                checked={settings.enableSimulatedNoise}
                onCheckedChange={(checked) => updateSettings({ enableSimulatedNoise: checked })}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleResetDefaults}
            className="gap-1.5 text-xs text-zinc-400 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </Button>
          <Button
            size="sm"
            onClick={() => setOpen(false)}
            className="gap-1.5 bg-white px-5 text-black hover:bg-zinc-200"
          >
            <Check className="h-3.5 w-3.5" />
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

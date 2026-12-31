import { useState, useEffect, useRef } from 'react';
import {
  Activity,
  ArrowUpRight,
  Volume2,
  VolumeX,
  Play,
  Car,
  AlertTriangle,
  Zap,
  ShieldCheck,
  Radio,
  Sparkles,
  Camera,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { playSyntheticSound, SoundType } from '@/lib/soundSynth';

interface InteractiveRadarHeroProps {
  onLaunchDashboard: () => void;
  onScrollToSandbox: () => void;
}

export const InteractiveRadarHero = ({
  onLaunchDashboard,
  onScrollToSandbox,
}: InteractiveRadarHeroProps) => {
  const [currentDb, setCurrentDb] = useState(38.4);
  const [activeSound, setActiveSound] = useState<SoundType | null>(null);
  const [detectionAlert, setDetectionAlert] = useState<{
    label: string;
    confidence: number;
    db: number;
    time: string;
  } | null>(null);
  const [audioWaves, setAudioWaves] = useState<number[]>(new Array(28).fill(12));

  // Audio wave fluctuation effect
  useEffect(() => {
    const interval = setInterval(() => {
      setAudioWaves((prev) => {
        const baseMultiplier = (currentDb - 30) / 60; // 0.1 to 1.0
        return prev.map((_, i) => {
          const centerDist = 1 - Math.abs(i - 14) / 14;
          const randomFactor = Math.random() * 0.35 + 0.65;
          const height = Math.max(8, Math.min(95, baseMultiplier * 85 * centerDist * randomFactor + Math.random() * 10));
          return height;
        });
      });
    });
    return () => clearInterval(interval);
  }, [currentDb]);

  const triggerSound = (type: SoundType) => {
    setActiveSound(type);

    playSyntheticSound(type, (db) => {
      setCurrentDb(db);
    });

    const now = new Date().toLocaleTimeString();
    if (type === 'honk') {
      setDetectionAlert({
        label: 'VEHICLE HORN DETECTED (420Hz Dual-Tone)',
        confidence: 99.4,
        db: 88.4,
        time: now,
      });
    } else if (type === 'engine') {
      setDetectionAlert({
        label: 'HEAVY DIESEL ACCELERATION / EXHAUST RUMBLE',
        confidence: 98.1,
        db: 82.5,
        time: now,
      });
    } else if (type === 'siren') {
      setDetectionAlert({
        label: 'EMERGENCY VEHICLE WAIL SIREN (700Hz–1.4kHz)',
        confidence: 99.8,
        db: 94.8,
        time: now,
      });
    } else if (type === 'glass') {
      setDetectionAlert({
        label: 'HIGH-FREQUENCY IMPACT BURST (>3.2kHz)',
        confidence: 97.6,
        db: 96.0,
        time: now,
      });
    } else {
      setDetectionAlert(null);
    }

    setTimeout(() => {
      setActiveSound(null);
    }, 1800);
  };

  const isExceeded = currentDb >= 70;
  const isElevated = currentDb >= 55;

  return (
    <section id="home" className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Top Eyebrow Tag (Inspiration Style: Our Capital, Your Success -> Our AI, Your Sound Intelligence) */}
        <div className="flex justify-center mb-6">
          <div className="hero-badge inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-950/50 border border-emerald-500/30 text-emerald-400 text-xs font-mono backdrop-blur-md shadow-[0_0_20px_rgba(34,197,94,0.15)]">
            <span className="text-zinc-400">Our AI Intelligence, Your</span>
            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Sound Security
            </span>
          </div>
        </div>

        {/* Hero Title with High-Contrast Typography and Glowing Green Neon Accents */}
        <div className="text-center max-w-4xl mx-auto space-y-4 mb-8">
          <h1 className="hero-title text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1]">
            Acoustic AI CCTV Intelligence
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 drop-shadow-[0_0_35px_rgba(34,197,94,0.4)]">
              Hear What Cameras Miss.
            </span>
          </h1>

          <p className="hero-subtitle text-base sm:text-xl text-zinc-300 max-w-2xl mx-auto font-normal font-sans leading-relaxed pt-2">
            Transform any camera or RTSP stream into an intelligent acoustic sensor. Instant AI detection for vehicle honks, revving engines, decibel violations, and noise compliance.
          </p>
        </div>

        {/* Hero Feature Badges (Inspiration Style) */}
        <div className="hero-pills flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 mb-10 max-w-3xl mx-auto text-xs font-mono text-zinc-300">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur">
            <Zap className="w-3.5 h-3.5 text-emerald-400" /> &lt;28ms DSP Latency
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> 99.4% Honk Precision
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur">
            <Activity className="w-3.5 h-3.5 text-emerald-400" /> Automated SPL Logging
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur">
            <Camera className="w-3.5 h-3.5 text-emerald-400" /> RTSP • DMSS • WebRTC
          </span>
        </div>

        {/* Hero Main Action Buttons (Inspiration Style pill with green arrow) */}
        <div className="hero-actions flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <button
            onClick={onLaunchDashboard}
            className="group relative inline-flex items-center justify-between gap-4 pl-6 pr-2 py-2.5 rounded-full bg-white text-black font-bold text-sm transition-all duration-300 hover:bg-zinc-100 hover:scale-105 shadow-[0_0_35px_rgba(34,197,94,0.5)] cursor-pointer w-full sm:w-auto"
          >
            <span>Start Live Monitoring</span>
            <span className="w-8 h-8 rounded-full bg-emerald-500 text-black flex items-center justify-center group-hover:translate-x-1 group-hover:scale-110 transition-transform duration-300 shadow-[0_0_15px_rgba(34,197,94,0.9)]">
              <ArrowUpRight className="w-4 h-4 font-bold" />
            </span>
          </button>

          <button
            onClick={onScrollToSandbox}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-black/60 hover:bg-white/10 text-white font-medium text-sm border border-white/15 backdrop-blur-md transition-all hover:border-emerald-500/40 w-full sm:w-auto"
          >
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>Interactive Audio Sandbox</span>
          </button>
        </div>

        {/* Interactive Live Acoustic Radar HUD Console */}
        <div className="hero-hud max-w-5xl mx-auto bg-card/90 border border-emerald-500/30 rounded-2xl shadow-[0_20px_70px_rgba(0,0,0,0.8)] backdrop-blur-2xl overflow-hidden relative">
          {/* Top Terminal Bar */}
          <div className="px-4 py-3 bg-zinc-950/90 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
              <span className="text-xs font-mono text-zinc-400 ml-2">
                node_01 // LIVE_ACOUSTIC_FFT_STREAM
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                NEURAL DSP RUNNING (20 FPS)
              </span>
            </div>
          </div>

          {/* Terminal Body */}
          <div className="p-5 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left: Live Decibel Meter & Waveform (Col 7) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase font-mono text-zinc-400 tracking-wider">
                    Instantaneous Sound Pressure Level (SPL)
                  </div>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span
                      className={`text-4xl md:text-5xl font-extrabold font-mono transition-colors duration-150 ${
                        isExceeded
                          ? 'text-destructive drop-shadow-[0_0_20px_rgba(239,68,68,0.8)]'
                          : isElevated
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {currentDb.toFixed(1)}
                    </span>
                    <span className="text-xl font-bold font-mono text-zinc-400">dB SPL</span>
                    <span
                      className={`ml-2 text-xs font-mono px-2 py-0.5 rounded border ${
                        isExceeded
                          ? 'bg-destructive/20 border-destructive text-red-400 animate-pulse'
                          : isElevated
                          ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                          : 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                      }`}
                    >
                      {isExceeded ? 'THRESHOLD EXCEEDED' : isElevated ? 'ELEVATED' : 'NOMINAL AMBIENT'}
                    </span>
                  </div>
                </div>

                <div className="text-right font-mono text-xs text-zinc-400 hidden sm:block">
                  <div>Threshold: <span className="text-white font-bold">70.0 dB</span></div>
                  <div>Frequency: <span className="text-emerald-400">420 Hz (Peak)</span></div>
                </div>
              </div>

              {/* Dynamic Waveform Visualizer */}
              <div className="bg-black/60 rounded-xl p-4 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span className="flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-400" />
                    REAL-TIME FREQUENCY SPECTRUM (30Hz — 16kHz)
                  </span>
                  <span>ISO 1996-2 WEIGHTED</span>
                </div>

                <div className="flex items-end justify-between gap-1 h-20 px-1 pt-2">
                  {audioWaves.map((height, i) => (
                    <div
                      key={i}
                      className={`w-full rounded-t-sm transition-all duration-75 ${
                        isExceeded
                          ? 'bg-destructive shadow-[0_0_8px_rgba(239,68,68,0.7)]'
                          : isElevated
                          ? 'bg-amber-400 shadow-[0_0_6px_rgba(245,158,11,0.5)]'
                          : 'bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.4)]'
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>

              {/* Detection Banner */}
              {detectionAlert ? (
                <div className="p-3.5 rounded-xl bg-destructive/15 border border-destructive/40 text-white flex items-center justify-between animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-destructive flex items-center justify-center text-white shrink-0">
                      <AlertTriangle className="w-4 h-4 animate-bounce" />
                    </div>
                    <div>
                      <div className="text-xs font-bold font-mono text-red-400 flex items-center gap-2">
                        <span>{detectionAlert.label}</span>
                        <span className="px-1.5 py-0.2 rounded bg-destructive text-[10px] text-white">
                          ALERT
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-300 font-mono">
                        Confidence: {detectionAlert.confidence}% • SPL Peak: {detectionAlert.db} dB @ {detectionAlert.time}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-zinc-400 text-xs font-mono flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Acoustic AI listening actively for vehicle horns, revs, and decibel spikes.</span>
                </div>
              )}
            </div>

            {/* Right: Interactive Acoustic Trigger Pads (Col 5) */}
            <div className="lg:col-span-5 bg-black/40 p-5 rounded-xl border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono uppercase text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Interactive Sound Simulation
                </span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                  Click to Test
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-sans">
                Trigger synthetic acoustic signatures below to simulate real-world CCTV noise breaches in real time:
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => triggerSound('honk')}
                  className={`p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                    activeSound === 'honk'
                      ? 'bg-emerald-500 text-black border-emerald-400 font-bold scale-[1.03] shadow-[0_0_20px_rgba(34,197,94,0.6)]'
                      : 'bg-card hover:bg-emerald-500/10 border-white/10 hover:border-emerald-500/40 text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Car className="w-4 h-4 text-emerald-400" />
                    <span className="text-[10px] font-mono opacity-80">88.4 dB</span>
                  </div>
                  <div className="text-xs font-semibold">Car Horn Honk</div>
                  <div className="text-[10px] text-zinc-400 font-mono">420Hz Dual-Tone</div>
                </button>

                <button
                  onClick={() => triggerSound('engine')}
                  className={`p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                    activeSound === 'engine'
                      ? 'bg-amber-500 text-black border-amber-400 font-bold scale-[1.03] shadow-[0_0_20px_rgba(245,158,11,0.6)]'
                      : 'bg-card hover:bg-amber-500/10 border-white/10 hover:border-amber-500/40 text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span className="text-[10px] font-mono opacity-80">82.5 dB</span>
                  </div>
                  <div className="text-xs font-semibold">Engine Rev</div>
                  <div className="text-[10px] text-zinc-400 font-mono">Sub-harmonic rumble</div>
                </button>

                <button
                  onClick={() => triggerSound('siren')}
                  className={`p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                    activeSound === 'siren'
                      ? 'bg-destructive text-white border-destructive font-bold scale-[1.03] shadow-[0_0_20px_rgba(239,68,68,0.6)]'
                      : 'bg-card hover:bg-destructive/10 border-white/10 hover:border-destructive/40 text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                    <span className="text-[10px] font-mono opacity-80">94.8 dB</span>
                  </div>
                  <div className="text-xs font-semibold">Siren Wail</div>
                  <div className="text-[10px] text-zinc-400 font-mono">700Hz–1.4kHz sweep</div>
                </button>

                <button
                  onClick={() => triggerSound('ambient')}
                  className={`p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                    activeSound === 'ambient'
                      ? 'bg-zinc-200 text-black border-white font-bold scale-[1.03]'
                      : 'bg-card hover:bg-white/10 border-white/10 text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Volume2 className="w-4 h-4 text-zinc-400" />
                    <span className="text-[10px] font-mono opacity-80">35.2 dB</span>
                  </div>
                  <div className="text-xs font-semibold">Quiet Ambient</div>
                  <div className="text-[10px] text-zinc-400 font-mono">Baseline room</div>
                </button>
              </div>

              <div className="pt-2">
                <Button
                  onClick={onLaunchDashboard}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-xl shadow-[0_0_15px_rgba(34,197,94,0.3)]"
                >
                  Open Full CCTV Console
                  <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

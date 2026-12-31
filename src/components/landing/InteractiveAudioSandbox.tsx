import { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Sliders,
  AlertTriangle,
  Zap,
  Activity,
  Car,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { playSyntheticSound } from '@/lib/soundSynth';

export const InteractiveAudioSandbox = () => {
  const [isMicActive, setIsMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [threshold, setThreshold] = useState(68);
  const [sensitivity, setSensitivity] = useState(1.0);
  const [currentDb, setCurrentDb] = useState(36.2);
  const [peakDb, setPeakDb] = useState(36.2);
  const [alertFired, setAlertFired] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Microphone stream capture
  const toggleMicrophone = async () => {
    if (isMicActive) {
      // Stop mic
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      setIsMicActive(false);
      return;
    }

    try {
      setMicError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      streamRef.current = stream;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.2;
      analyserRef.current = analyser;

      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);

      setIsMicActive(true);

      const timeData = new Uint8Array(analyser.fftSize);

      const analyze = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteTimeDomainData(timeData);

        let sum = 0;
        for (let i = 0; i < timeData.length; i++) {
          const norm = (timeData[i] - 128) / 128;
          sum += norm * norm;
        }
        const rms = Math.sqrt(sum / timeData.length);

        let db = 32;
        if (rms > 0.0001) {
          db = Math.min(115, Math.max(30, (20 * Math.log10(rms) + 92) * sensitivity));
        }

        const rounded = Math.round(db * 10) / 10;
        setCurrentDb(rounded);
        setPeakDb((p) => Math.max(p, rounded));

        if (rounded >= threshold) {
          setAlertFired(true);
        }

        animFrameRef.current = requestAnimationFrame(analyze);
      };

      analyze();
    } catch (err: unknown) {
      const error = err as Error;
      setMicError(error.message || 'Microphone permission denied.');
      setIsMicActive(false);
    }
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  // Alert flash reset
  useEffect(() => {
    if (alertFired) {
      const timer = setTimeout(() => setAlertFired(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [alertFired]);

  const testSyntheticSpike = (type: 'honk' | 'engine' | 'siren') => {
    playSyntheticSound(type, (db) => {
      const scaled = Math.round(db * sensitivity * 10) / 10;
      setCurrentDb(scaled);
      setPeakDb((p) => Math.max(p, scaled));
      if (scaled >= threshold) {
        setAlertFired(true);
      }
    });
  };

  // Needle angle for gauge: 30 dB = -90deg, 110 dB = +90deg
  const gaugePercent = Math.min(1, Math.max(0, (currentDb - 30) / 80));
  const needleAngle = -90 + gaugePercent * 180;

  const isExceeded = currentDb >= threshold;
  const isElevated = currentDb >= threshold - 10;

  return (
    <section id="sandbox" className="py-24 relative overflow-hidden bg-black/60 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-950/50 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
            <Sliders className="w-3.5 h-3.5" />
            <span>INTERACTIVE ACOUSTIC LAB</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Live Decibel & Threshold{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
              Interactive Sandbox
            </span>
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 font-sans">
            Connect your device microphone or test synthetic sound signatures to see how DecibelWatch evaluates SPL levels in real time.
          </p>
        </div>

        {/* Sandbox Board */}
        <div className="max-w-5xl mx-auto bg-card/90 border border-emerald-500/30 rounded-3xl p-6 sm:p-10 backdrop-blur-2xl shadow-[0_20px_80px_rgba(0,0,0,0.8)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Analog / Digital Decibel Dial (Col 6) */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center p-6 rounded-2xl bg-black/60 border border-white/10 relative overflow-hidden">
            {/* Alert Glow Overlay */}
            {alertFired && (
              <div className="absolute inset-0 bg-destructive/15 border-2 border-destructive animate-pulse rounded-2xl pointer-events-none" />
            )}

            <div className="text-xs font-mono uppercase text-zinc-400 mb-2">
              Analog Decibel Gauge (dB SPL)
            </div>

            {/* Circular Meter SVG */}
            <div className="relative w-64 h-36 flex items-end justify-center mb-4">
              <svg className="w-64 h-36 overflow-visible" viewBox="0 0 200 110">
                {/* Dial Arc */}
                <path
                  d="M 20 100 A 80 80 0 0 1 180 100"
                  fill="none"
                  stroke="#27272a"
                  strokeWidth="16"
                  strokeLinecap="round"
                />
                {/* Safe zone green */}
                <path
                  d="M 20 100 A 80 80 0 0 1 100 20"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="16"
                  strokeOpacity="0.8"
                  strokeLinecap="round"
                />
                {/* Warning zone amber */}
                <path
                  d="M 100 20 A 80 80 0 0 1 150 40"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="16"
                  strokeOpacity="0.8"
                />
                {/* Danger zone red */}
                <path
                  d="M 150 40 A 80 80 0 0 1 180 100"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="16"
                  strokeOpacity="0.8"
                  strokeLinecap="round"
                />

                {/* Threshold Marker Indicator */}
                <circle cx="100" cy="100" r="8" fill="#18181b" stroke="#3f3f46" strokeWidth="2" />

                {/* Needle */}
                <g transform={`rotate(${needleAngle} 100 100)`} className="transition-transform duration-100 ease-out">
                  <line
                    x1="100"
                    y1="100"
                    x2="100"
                    y2="25"
                    stroke={isExceeded ? '#ef4444' : isElevated ? '#f59e0b' : '#34d399'}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <circle cx="100" cy="100" r="5" fill="#34d399" />
                </g>
              </svg>
            </div>

            {/* Digital Readout */}
            <div className="text-center space-y-1">
              <div className="flex items-baseline justify-center gap-2">
                <span
                  className={`text-5xl font-black font-mono tracking-tight transition-colors ${
                    isExceeded
                      ? 'text-destructive drop-shadow-[0_0_20px_rgba(239,68,68,0.8)]'
                      : isElevated
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                  }`}
                >
                  {currentDb.toFixed(1)}
                </span>
                <span className="text-xl font-bold font-mono text-zinc-400">dB</span>
              </div>

              <div className="flex items-center justify-center gap-4 text-xs font-mono text-zinc-400 pt-1">
                <span>Peak: <strong className="text-white">{peakDb.toFixed(1)} dB</strong></span>
                <span>•</span>
                <span>Threshold: <strong className="text-emerald-400">{threshold} dB</strong></span>
              </div>

              <div className="pt-3">
                <button
                  onClick={() => setPeakDb(currentDb)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 text-xs font-mono border border-white/10"
                >
                  <RotateCcw className="w-3 h-3" /> Reset Peak
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Controls, Sliders & Mic Ingest (Col 6) */}
          <div className="lg:col-span-6 space-y-6">
            {/* Live Mic Button */}
            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold font-mono text-white flex items-center gap-1.5">
                    <Mic className="w-4 h-4 text-emerald-400" />
                    Real Microphone Ingestion
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    Stream your real room audio directly into the sandbox
                  </div>
                </div>

                <Button
                  onClick={toggleMicrophone}
                  variant={isMicActive ? 'destructive' : 'default'}
                  className={`font-mono text-xs font-bold rounded-xl ${
                    isMicActive ? '' : 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_0_15px_rgba(34,197,94,0.4)]'
                  }`}
                >
                  {isMicActive ? (
                    <>
                      <MicOff className="w-3.5 h-3.5 mr-1.5" /> Stop Mic
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5 mr-1.5" /> Connect Mic
                    </>
                  )}
                </Button>
              </div>

              {micError && (
                <div className="p-2 rounded bg-destructive/10 border border-destructive/30 text-[11px] text-red-400 font-mono">
                  {micError}
                </div>
              )}
            </div>

            {/* Threshold Slider */}
            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-white font-semibold">Violation Threshold</span>
                <span className="text-emerald-400 font-bold">{threshold} dB SPL</span>
              </div>
              <Slider
                value={[threshold]}
                onValueChange={(val) => setThreshold(val[0])}
                min={45}
                max={95}
                step={1}
                className="py-2"
              />
              <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                <span>45 dB (Quiet Office)</span>
                <span>70 dB (Street)</span>
                <span>95 dB (Horn/Siren)</span>
              </div>
            </div>

            {/* Quick Test Sound Triggers */}
            <div className="space-y-2">
              <div className="text-xs font-mono text-zinc-400 flex items-center justify-between">
                <span>QUICK TEST SYNTHESIZERS</span>
                <span className="text-[10px] text-emerald-400">Instant Reaction</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => testSyntheticSpike('honk')}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-500/40 text-xs font-mono font-bold text-white flex flex-col items-center gap-1 transition-all"
                >
                  <Car className="w-4 h-4 text-emerald-400" />
                  <span>Car Horn</span>
                </button>

                <button
                  onClick={() => testSyntheticSpike('engine')}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-amber-500/20 border border-white/10 hover:border-amber-500/40 text-xs font-mono font-bold text-white flex flex-col items-center gap-1 transition-all"
                >
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>Engine Rev</span>
                </button>

                <button
                  onClick={() => testSyntheticSpike('siren')}
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-destructive/20 border border-white/10 hover:border-destructive/40 text-xs font-mono font-bold text-white flex flex-col items-center gap-1 transition-all"
                >
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span>Siren</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

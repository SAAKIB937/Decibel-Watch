import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Mic,
  Cpu,
  ShieldAlert,
  ArrowRight,
  Waveform,
  Activity,
  Layers,
  FileCheck2,
  BellRing,
  Camera,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export const PinnedHowItWorks = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      number: '01',
      title: 'Multi-Protocol Acoustic Ingestion',
      subtitle: 'Zero-latency audio capture from any camera, RTSP feed, or phone mic',
      icon: Mic,
      description:
        'DecibelWatch connects directly to IP cameras (RTSP/ONVIF), Dahua DMSS feeds, webcams, or mobile phone microphones. WebAudio decoders stream 16-bit 48kHz audio streams with sub-30ms hardware buffering.',
      features: [
        'Direct RTSP, DMSS & WebRTC stream parsing',
        'Hardware-accelerated audio frame splitting',
        'Automatic gain normalization & echo elimination',
      ],
      badge: 'INGESTION ENGINE',
      codeSnippet: `stream.connect({
  codec: "PCM_16BIT",
  sampleRate: 48000,
  latency: "<28ms",
  protocol: "RTSP | DMSS | WEBRTC"
});`,
    },
    {
      number: '02',
      title: 'Neural Fourier DSP & Honk Isolation',
      subtitle: '20 FPS Fourier spectral analysis separating car horns from traffic',
      icon: Cpu,
      description:
        'Continuous Fast Fourier Transform (FFT) breaks the incoming sound wave into discrete frequency bins. Our neural classifier evaluates 350Hz–500Hz harmonic signatures to detect vehicle horns with 99.4% precision.',
      features: [
        '512-point FFT window with 20 FPS spectral resolution',
        'Dual-tone harmonic detection for standard vehicle horns',
        'Background noise subtraction & wind filtering',
      ],
      badge: 'NEURAL CLASSIFIER',
      codeSnippet: `const fft = audioContext.createAnalyser();
const signature = neuralModel.evaluate(fft.getByteFrequencyData());
// Confidence: 99.4% (Dual-tone 420Hz peak)`,
    },
    {
      number: '03',
      title: 'Real-Time Alerting & ISO Audit Logging',
      subtitle: 'Instant push notifications, live dashboard flashes & PDF reports',
      icon: ShieldAlert,
      description:
        'When noise levels cross configured decibel thresholds (e.g. 70 dB) or vehicle honks are confirmed, the system immediately dispatches visual alerts, bookmarks the CCTV clip, and appends to the ISO 1996 audit log.',
      features: [
        'Instant multi-client visual flashing & needle alerts',
        'Synchronized CCTV frame capture and timestamping',
        'One-click ISO 1996 compliance PDF report generation',
      ],
      badge: 'AUTOMATED ENFORCEMENT',
      codeSnippet: `if (decibel >= threshold || signature.isHonk) {
  system.dispatchAlert({ level: "CRITICAL", db, time });
  auditLogger.recordIncident({ snapshot, courtReady: true });
}`,
    },
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      const container = containerRef.current;
      if (!container) return;

      // ScrollTrigger to trigger step changes on scroll
      ScrollTrigger.create({
        trigger: container,
        start: 'top top',
        end: '+=1800',
        pin: true,
        scrub: 0.5,
        onUpdate: (self) => {
          const progress = self.progress;
          const index = Math.min(2, Math.floor(progress * 3));
          setActiveStep(index);
        },
      });

      // Animate header entry
      gsap.from('.how-it-works-header', {
        scrollTrigger: {
          trigger: container,
          start: 'top 80%',
        },
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const current = steps[activeStep];
  const IconComponent = current.icon;

  return (
    <section
      ref={containerRef}
      id="how-it-works"
      className="relative min-h-screen py-20 flex flex-col justify-center bg-black/40 border-y border-white/5 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full relative z-10">
        {/* Section Header */}
        <div className="how-it-works-header text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs font-mono mb-4">
            <Layers className="w-3.5 h-3.5" />
            <span>HOW IT WORKS // ARCHITECTURE</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Three Steps from Sound Wave to{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
              Instant Action
            </span>
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 font-sans mt-3">
            Explore the high-speed pipeline powering real-time acoustic surveillance with sub-30ms responsiveness.
          </p>
        </div>

        {/* Step Progress Bar */}
        <div className="flex items-center justify-between max-w-2xl mx-auto mb-10 gap-2 sm:gap-4">
          {steps.map((step, idx) => (
            <button
              key={step.number}
              onClick={() => setActiveStep(idx)}
              className={`flex-1 py-3 px-3 rounded-xl border text-left transition-all duration-300 cursor-pointer ${
                activeStep === idx
                  ? 'bg-emerald-500/15 border-emerald-500/50 shadow-[0_0_20px_rgba(34,197,94,0.2)]'
                  : 'bg-white/5 border-white/10 opacity-60 hover:opacity-100'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded ${
                    activeStep === idx
                      ? 'bg-emerald-500 text-black'
                      : 'bg-white/10 text-zinc-400'
                  }`}
                >
                  {step.number}
                </span>
                <span className="text-xs font-bold text-white truncate hidden sm:inline">
                  {step.badge}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Interactive Step Card Display */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center max-w-5xl mx-auto">
          {/* Left: Step Details (Col 6) */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold">
              <IconComponent className="w-4 h-4" />
              <span>STEP {current.number} // {current.badge}</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
              {current.title}
            </h3>

            <p className="text-sm sm:text-base text-zinc-300 font-sans leading-relaxed">
              {current.description}
            </p>

            <div className="space-y-2.5 pt-2">
              {current.features.map((feat, i) => (
                <div key={i} className="flex items-center gap-3 text-xs sm:text-sm text-zinc-300 font-sans">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/40 text-xs font-bold">
                    ✓
                  </div>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Interactive Terminal / Pipeline Visualization (Col 6) */}
          <div className="lg:col-span-6 bg-zinc-950/90 border border-emerald-500/30 rounded-2xl p-6 shadow-[0_10px_40px_rgba(0,0,0,0.8)] backdrop-blur-xl relative space-y-4">
            {/* Top terminal bar */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-mono text-emerald-400">
                  pipeline_stage_{activeStep + 1}.dsp
                </span>
              </div>
              <span className="text-[10px] font-mono text-zinc-500">
                ACTIVE_NODE // RUNNING
              </span>
            </div>

            {/* Visual Step Graphic */}
            <div className="p-4 rounded-xl bg-black/60 border border-white/10 space-y-3">
              {activeStep === 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                    <span>AUDIO STREAMS INGESTED</span>
                    <span className="text-emerald-400">4 CHANNELS SYNCED</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-lg bg-white/5 border border-emerald-500/30 text-xs font-mono flex items-center gap-2 text-white">
                      <Camera className="w-4 h-4 text-emerald-400" />
                      <span>RTSP_CAM_01</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white/5 border border-emerald-500/30 text-xs font-mono flex items-center gap-2 text-white">
                      <Activity className="w-4 h-4 text-teal-400" />
                      <span>DMSS_DAHUA_4K</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white/5 border border-emerald-500/30 text-xs font-mono flex items-center gap-2 text-white">
                      <Mic className="w-4 h-4 text-amber-400" />
                      <span>PHONE_MIC_USB</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white/5 border border-emerald-500/30 text-xs font-mono flex items-center gap-2 text-white">
                      <Layers className="w-4 h-4 text-purple-400" />
                      <span>WEBRTC_AUDIO</span>
                    </div>
                  </div>
                </div>
              )}

              {activeStep === 1 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                    <span>NEURAL FFT SPECTRAL MAP</span>
                    <span className="text-emerald-400">HONK DETECTED (99.4%)</span>
                  </div>
                  <div className="h-20 bg-black/80 rounded-lg p-2 flex items-end justify-between gap-1 border border-emerald-500/30">
                    {Array.from({ length: 24 }).map((_, i) => {
                      const isPeak = i >= 9 && i <= 14;
                      return (
                        <div
                          key={i}
                          className={`w-full rounded-t-sm transition-all duration-200 ${
                            isPeak
                              ? 'bg-emerald-400 h-[90%] shadow-[0_0_10px_rgba(34,197,94,0.8)]'
                              : 'bg-zinc-700 h-[25%]'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <div className="text-[10px] font-mono text-emerald-400 text-center">
                    Dual Harmonic Peak at 420Hz + 505Hz matches Horn Sound Signature
                  </div>
                </div>
              )}

              {activeStep === 2 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                    <span>DISPATCH & ENFORCEMENT</span>
                    <span className="text-red-400">ALERT DISPATCHED</span>
                  </div>
                  <div className="space-y-2">
                    <div className="p-2.5 rounded-lg bg-destructive/15 border border-destructive/40 flex items-center gap-3 text-xs font-mono text-white">
                      <BellRing className="w-4 h-4 text-red-400 animate-bounce" />
                      <div>
                        <div className="font-bold text-red-400">SPL Breach: 88.4 dB (Limit: 70.0 dB)</div>
                        <div className="text-[10px] text-zinc-400">Multi-device push notification sent</div>
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-xs font-mono text-white">
                      <FileCheck2 className="w-4 h-4 text-emerald-400" />
                      <div>
                        <div className="font-bold text-emerald-400">ISO 1996-2 Audit Log Appended</div>
                        <div className="text-[10px] text-zinc-400">Timestamped PDF ready for download</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Code Block Snippet */}
            <div className="bg-black/90 p-3 rounded-xl border border-white/5 font-mono text-[11px] text-emerald-300/90 overflow-x-auto leading-relaxed">
              <pre>{current.codeSnippet}</pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

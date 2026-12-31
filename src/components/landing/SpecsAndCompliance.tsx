import {
  Camera,
  Server,
  ShieldCheck,
  FileText,
  Clock,
  Radio,
  Cpu,
  Lock,
  Download,
} from 'lucide-react';

export const SpecsAndCompliance = () => {
  return (
    <section id="specs" className="py-24 relative overflow-hidden bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-950/50 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
            <Cpu className="w-3.5 h-3.5" />
            <span>INTEROPERABILITY & COMPLIANCE</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Universal Protocol Support &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
              Audit-Ready Reports
            </span>
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 font-sans">
            Integrates natively with existing security cameras, NVRs, and municipal noise compliance frameworks.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {/* Card 1: Protocol Support (Col span 2) */}
          <div className="md:col-span-2 p-8 rounded-3xl bg-card/90 border border-white/10 hover:border-emerald-500/40 transition-all backdrop-blur-xl space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Universal Camera & Ingestion Protocols</h3>
                  <p className="text-xs text-zinc-400">Direct streaming without proprietary gateways</p>
                </div>
              </div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                ZERO GATEWAY
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              {[
                { name: 'RTSP / RTP', desc: 'H.264 / AAC Audio' },
                { name: 'Dahua DMSS', desc: 'Direct P2P Stream' },
                { name: 'ONVIF Profile S/T', desc: 'Audio Backchannel' },
                { name: 'HLS / m3u8', desc: 'Low-latency HTTP' },
                { name: 'WebRTC Ingest', desc: 'Phone & Mobile Mic' },
                { name: 'USB / Line-In', desc: 'Studio SPL Calibrated' },
              ].map((proto, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                  <div className="text-xs font-mono font-bold text-emerald-400">{proto.name}</div>
                  <div className="text-[11px] text-zinc-400 font-sans">{proto.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Sub-30ms Latency Edge processing */}
          <div className="p-8 rounded-3xl bg-card/90 border border-white/10 hover:border-emerald-500/40 transition-all backdrop-blur-xl flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Sub-30ms Edge Processing</h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Inference happens directly at the stream level, eliminating cloud trip delays.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2 font-mono text-xs">
              <div className="flex justify-between items-center">
                <span className="text-zinc-400">DecibelWatch Edge:</span>
                <span className="text-emerald-400 font-bold">&lt;28 ms</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                <div className="w-[15%] h-full bg-emerald-400 rounded-full" />
              </div>

              <div className="flex justify-between items-center pt-2 text-zinc-500">
                <span>Standard Cloud AI:</span>
                <span>2,400 ms</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                <div className="w-[90%] h-full bg-red-500/50 rounded-full" />
              </div>
            </div>
          </div>

          {/* Card 3: ISO 1996 & Court-Admissible Reporting */}
          <div className="p-8 rounded-3xl bg-card/90 border border-white/10 hover:border-emerald-500/40 transition-all backdrop-blur-xl flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">ISO 1996-2 Compliance</h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Automated decibel logging meets EPA & municipal noise criteria with verifiable timestamps.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between text-xs font-mono text-emerald-400">
              <span>Automated PDF Export</span>
              <Download className="w-4 h-4" />
            </div>
          </div>

          {/* Card 4: Security & Privacy (Col span 2) */}
          <div className="md:col-span-2 p-8 rounded-3xl bg-card/90 border border-white/10 hover:border-emerald-500/40 transition-all backdrop-blur-xl space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Zero Audio Eavesdropping & Data Privacy</h3>
                  <p className="text-xs text-zinc-400">Only extracted acoustic mathematical metrics are stored</p>
                </div>
              </div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/30">
                GDPR & CCPA COMPLIANT
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-zinc-300 font-sans">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-black/40 border border-white/5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Raw speech audio is discarded after FFT feature extraction. No voice recordings saved.</span>
              </div>
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-black/40 border border-white/5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>End-to-end cryptographic hashing of incident logs prevents tampering during legal dispute.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

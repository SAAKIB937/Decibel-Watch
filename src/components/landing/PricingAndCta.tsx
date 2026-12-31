import { ArrowUpRight, Check, Sparkles, Shield, Building, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PricingAndCtaProps {
  onLaunchDashboard: () => void;
  onOpenLogin: () => void;
}

export const PricingAndCta = ({ onLaunchDashboard, onOpenLogin }: PricingAndCtaProps) => {
  return (
    <section className="py-24 relative overflow-hidden bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 space-y-20">
        {/* Pricing Tiers */}
        <div>
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-950/50 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
              <Zap className="w-3.5 h-3.5" />
              <span>FLEXIBLE DEPLOYMENT</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Scale Acoustic Security to Any{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
                Facility
              </span>
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 font-sans">
              Choose the right tier for residential gates, logistics depots, or city-wide camera networks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
            {/* Starter */}
            <div className="p-8 rounded-3xl bg-card/80 border border-white/10 hover:border-white/20 transition-all backdrop-blur-xl flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="text-xs font-mono font-bold text-zinc-400 uppercase">Single Feed</div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-white font-mono">$0</span>
                  <span className="text-xs text-zinc-400 font-mono">/ sandbox demo</span>
                </div>
                <p className="text-xs text-zinc-300 font-sans">
                  Ideal for testing browser microphones and evaluating acoustic AI detection.
                </p>

                <div className="space-y-2.5 pt-4 border-t border-white/10 text-xs text-zinc-300 font-sans">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>1 Live Audio / Mic Ingestion Stream</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Real-Time Decibel Gauge & Waveform</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Vehicle Honk Classifier</span>
                  </div>
                </div>
              </div>

              <Button
                onClick={onLaunchDashboard}
                variant="outline"
                className="w-full rounded-full border-white/20 text-white font-mono text-xs hover:bg-white/10"
              >
                Launch Demo Feed
              </Button>
            </div>

            {/* Pro Security Station (Highlighted) */}
            <div className="p-8 rounded-3xl bg-gradient-to-b from-emerald-950/40 via-card to-card border-2 border-emerald-400 shadow-[0_0_50px_rgba(34,197,94,0.25)] flex flex-col justify-between space-y-6 relative">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-emerald-500 text-black font-mono text-[11px] font-bold shadow-[0_0_15px_rgba(34,197,94,0.8)]">
                MOST POPULAR
              </div>

              <div className="space-y-4">
                <div className="text-xs font-mono font-bold text-emerald-400 uppercase">Commercial Site</div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-white font-mono">$49</span>
                  <span className="text-xs text-zinc-400 font-mono">/ mo per station</span>
                </div>
                <p className="text-xs text-zinc-300 font-sans">
                  Complete RTSP & DMSS CCTV audio monitoring with instant noise threshold enforcement.
                </p>

                <div className="space-y-2.5 pt-4 border-t border-white/10 text-xs text-zinc-300 font-sans">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Up to 16 Concurrent RTSP/DMSS Cameras</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Honk, Engine Rev & Siren Neural Models</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Instant Push & Webhook Dispatch</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Court-Admissible ISO 1996 PDF Logs</span>
                  </div>
                </div>
              </div>

              <button
                onClick={onLaunchDashboard}
                className="w-full py-3 px-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs font-mono shadow-[0_0_20px_rgba(34,197,94,0.5)] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Launch CCTV Console</span>
                <ArrowUpRight className="w-4 h-4 font-bold" />
              </button>
            </div>

            {/* Enterprise Campus */}
            <div className="p-8 rounded-3xl bg-card/80 border border-white/10 hover:border-white/20 transition-all backdrop-blur-xl flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="text-xs font-mono font-bold text-zinc-400 uppercase">Enterprise Campus</div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-white font-mono">$199</span>
                  <span className="text-xs text-zinc-400 font-mono">/ mo campus-wide</span>
                </div>
                <p className="text-xs text-zinc-300 font-sans">
                  Multi-campus deployment with localized acoustic heatmaps and custom neural training.
                </p>

                <div className="space-y-2.5 pt-4 border-t border-white/10 text-xs text-zinc-300 font-sans">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Unlimited Camera Nodes & NVR Sync</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Custom Industrial Sound Training</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Dedicated On-Premises Edge Gateways</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>24/7 Priority SLA & API Webhooks</span>
                  </div>
                </div>
              </div>

              <Button
                onClick={onOpenLogin}
                variant="outline"
                className="w-full rounded-full border-white/20 text-white font-mono text-xs hover:bg-white/10"
              >
                Contact Enterprise
              </Button>
            </div>
          </div>
        </div>

        {/* High-Impact Glowing Radar CTA Banner */}
        <div className="relative rounded-3xl bg-gradient-to-r from-emerald-950/80 via-zinc-950 to-emerald-950/80 border border-emerald-500/40 p-10 md:p-16 text-center overflow-hidden shadow-[0_20px_80px_rgba(34,197,94,0.2)]">
          {/* Subtle Radar Ring Graphic */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-emerald-500/10 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-emerald-500/20 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] rounded-full border border-emerald-500/30 pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-mono text-xs border border-emerald-500/40">
              <Sparkles className="w-3.5 h-3.5" />
              <span>READY IN UNDER 60 SECONDS</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Upgrade Your CCTV System to{' '}
              <span className="text-emerald-400">Hear Every Threat</span>
            </h2>

            <p className="text-sm sm:text-base text-zinc-300 font-sans max-w-xl mx-auto">
              Add intelligent sound surveillance to your cameras right now. No specialized hardware required.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <button
                onClick={onLaunchDashboard}
                className="group relative inline-flex items-center justify-between gap-4 pl-6 pr-2 py-3 rounded-full bg-white text-black font-bold text-sm transition-all duration-300 hover:bg-zinc-100 hover:scale-105 shadow-[0_0_30px_rgba(34,197,94,0.6)] cursor-pointer w-full sm:w-auto"
              >
                <span>Launch Live CCTV Console</span>
                <span className="w-8 h-8 rounded-full bg-emerald-500 text-black flex items-center justify-center group-hover:translate-x-1 transition-transform duration-300 shadow-[0_0_15px_rgba(34,197,94,0.9)]">
                  <ArrowUpRight className="w-4 h-4 font-bold" />
                </span>
              </button>

              <Button
                variant="outline"
                onClick={onOpenLogin}
                className="rounded-full px-6 py-6 border-white/20 text-white font-mono text-xs hover:bg-white/10 w-full sm:w-auto"
              >
                Sign In to Station
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

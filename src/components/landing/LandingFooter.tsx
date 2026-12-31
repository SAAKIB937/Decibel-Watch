import { useState } from 'react';
import { Activity, Shield, Check, X, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LandingFooterProps {
  onLaunchDashboard: () => void;
  onOpenLogin: () => void;
}

export const LandingFooter = ({ onLaunchDashboard, onOpenLogin }: LandingFooterProps) => {
  const [cookieDismissed, setCookieDismissed] = useState(false);

  return (
    <footer className="relative bg-zinc-950 border-t border-white/10 pt-16 pb-28 sm:pb-20 text-zinc-400 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                <Activity className="w-5 h-5 text-emerald-400" />
              </div>
              <span className="font-bold text-lg tracking-tight text-white">
                DECIBEL<span className="text-emerald-400 font-extrabold">WATCH</span>
              </span>
            </div>
            <p className="text-xs text-zinc-400 max-w-sm leading-relaxed">
              Real-time acoustic AI surveillance system designed for CCTV monitoring, car horn detection, excessive vehicle acceleration, and automated noise compliance enforcement.
            </p>
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>All Neural Ingestion Nodes Operational</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <div className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              Navigation
            </div>
            <ul className="space-y-2 text-xs font-mono">
              <li>
                <a href="#home" className="hover:text-emerald-400 transition-colors">
                  Home Overview
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-emerald-400 transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#sound-models" className="hover:text-emerald-400 transition-colors">
                  Sound Recognition Matrix
                </a>
              </li>
              <li>
                <a href="#sandbox" className="hover:text-emerald-400 transition-colors">
                  Live Decibel Sandbox
                </a>
              </li>
              <li>
                <a href="#specs" className="hover:text-emerald-400 transition-colors">
                  Hardware & Protocols
                </a>
              </li>
            </ul>
          </div>

          {/* System Control */}
          <div className="space-y-3">
            <div className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              System Access
            </div>
            <div className="space-y-2">
              <Button
                onClick={onLaunchDashboard}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold rounded-xl"
              >
                Launch Console <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
              </Button>
              <Button
                onClick={onOpenLogin}
                variant="outline"
                className="w-full border-white/20 text-white font-mono text-xs hover:bg-white/10 rounded-xl"
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500">
          <div>© {new Date().getFullYear()} DecibelWatch Inc. All rights reserved.</div>
          <div className="flex items-center gap-6">
            <span>ISO 1996-2 / EPA Ready</span>
            <span>GDPR Audio Compliant</span>
            <span>Sub-30ms Edge Engine</span>
          </div>
        </div>
      </div>

      {/* Floating Bottom Status / Consent Strip (Matching the bottom strip in inspiration image) */}
      {!cookieDismissed && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-2xl animate-in slide-in-from-bottom-4 duration-300">
          <div className="p-3.5 sm:p-4 rounded-2xl bg-zinc-950/95 border border-emerald-500/30 backdrop-blur-2xl shadow-[0_10px_35px_rgba(0,0,0,0.9)] flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs font-mono text-zinc-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
              <span>
                WebAudio DSP Engine loaded. Audio streams processed locally in browser with zero voice logging.
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setCookieDismissed(true)}
                className="px-3 py-1 text-[11px] font-mono text-zinc-400 hover:text-white"
              >
                Dismiss
              </button>
              <button
                onClick={() => setCookieDismissed(true)}
                className="px-4 py-1.5 rounded-full bg-white text-black font-mono text-xs font-bold hover:bg-zinc-200 transition-colors shadow-[0_0_10px_rgba(255,255,255,0.4)]"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};

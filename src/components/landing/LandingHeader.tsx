import { useState, useEffect } from 'react';
import { Activity, ArrowUpRight, Volume2, Shield, Menu, X, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LandingHeaderProps {
  onLaunchDashboard: () => void;
  onOpenLogin: () => void;
}

export const LandingHeader = ({ onLaunchDashboard, onOpenLogin }: LandingHeaderProps) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      const sections = ['home', 'how-it-works', 'acoustic-ai', 'sound-models', 'sandbox', 'specs'];
      const scrollPos = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'py-3 bg-black/80 backdrop-blur-xl border-b border-emerald-500/20 shadow-[0_4px_30px_rgba(0,0,0,0.8)]'
          : 'py-5 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        {/* Left: Brand Identity */}
        <div
          onClick={() => scrollToSection('home')}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center group-hover:border-emerald-400 group-hover:bg-emerald-500/20 transition-all shadow-[0_0_15px_rgba(34,197,94,0.2)]">
            <Activity className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight text-white group-hover:text-emerald-400 transition-colors">
                DECIBEL<span className="text-emerald-400 font-extrabold">WATCH</span>
              </span>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                v2.4 AI
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground font-mono tracking-wider">
              Acoustic CCTV Intelligence
            </p>
          </div>
        </div>

        {/* Center: Sleek Pill Navigation Bar (Inspiration Style) */}
        <nav className="hidden lg:flex items-center gap-1 bg-black/60 backdrop-blur-md border border-white/10 rounded-full px-2 py-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
          {[
            { id: 'home', label: 'Home' },
            { id: 'how-it-works', label: 'How It Works' },
            { id: 'acoustic-ai', label: 'Acoustic AI' },
            { id: 'sound-models', label: 'Sound Models' },
            { id: 'sandbox', label: 'Live Sandbox' },
            { id: 'specs', label: 'Specs & Protocols' },
          ].map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-[0_0_12px_rgba(34,197,94,0.25)] font-semibold'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Action Buttons */}
        <div className="hidden sm:flex items-center gap-3">
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>DSP Latency &lt;28ms</span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={onOpenLogin}
            className="text-xs text-zinc-300 hover:text-white hover:bg-white/10 rounded-full px-4"
          >
            Sign In
          </Button>

          {/* Glowing Green Launch Button (Matching inspiration pill CTA) */}
          <button
            onClick={onLaunchDashboard}
            className="group relative inline-flex items-center gap-2 pl-4 pr-1.5 py-1.5 rounded-full bg-white text-black font-semibold text-xs transition-all duration-300 hover:bg-zinc-100 hover:shadow-[0_0_25px_rgba(34,197,94,0.6)] cursor-pointer"
          >
            <span>Launch Monitor</span>
            <span className="w-6 h-6 rounded-full bg-emerald-500 text-black flex items-center justify-center group-hover:rotate-45 transition-transform duration-300 shadow-[0_0_10px_rgba(34,197,94,0.8)]">
              <ArrowUpRight className="w-3.5 h-3.5 font-bold" />
            </span>
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="lg:hidden flex items-center gap-2">
          <button
            onClick={onLaunchDashboard}
            className="text-xs font-medium px-3 py-1.5 bg-emerald-500 text-black rounded-full font-mono"
          >
            Launch
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-card/80 border border-white/10 text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-down Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-zinc-950/95 border-b border-emerald-500/20 backdrop-blur-2xl px-6 py-6 space-y-3 animate-in slide-in-from-top-4 duration-200">
          {[
            { id: 'home', label: 'Home' },
            { id: 'how-it-works', label: 'How It Works' },
            { id: 'acoustic-ai', label: 'Acoustic AI Engine' },
            { id: 'sound-models', label: 'Sound Recognition Models' },
            { id: 'sandbox', label: 'Live Audio Sandbox' },
            { id: 'specs', label: 'Hardware & Protocols' },
          ].map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToSection(link.id)}
              className="w-full text-left py-2 px-3 rounded-lg text-sm text-zinc-300 hover:text-emerald-400 hover:bg-emerald-500/10 flex items-center justify-between"
            >
              <span>{link.label}</span>
              <ChevronRight className="w-4 h-4 text-emerald-500" />
            </button>
          ))}
          <div className="pt-4 border-t border-white/10 flex flex-col gap-2">
            <Button
              onClick={onLaunchDashboard}
              className="w-full bg-emerald-500 text-black hover:bg-emerald-400 font-bold"
            >
              Launch Live Console
            </Button>
            <Button
              variant="outline"
              onClick={onOpenLogin}
              className="w-full border-white/20 text-white"
            >
              Sign In
            </Button>
          </div>
        </div>
      )}
    </header>
  );
};

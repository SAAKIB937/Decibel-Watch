import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FloatingFormulas } from '@/components/landing/FloatingFormulas';
import { LandingHeader } from '@/components/landing/LandingHeader';
import { InteractiveRadarHero } from '@/components/landing/InteractiveRadarHero';
import { PinnedHowItWorks } from '@/components/landing/PinnedHowItWorks';
import { SoundModelsMatrix } from '@/components/landing/SoundModelsMatrix';
import { InteractiveAudioSandbox } from '@/components/landing/InteractiveAudioSandbox';
import { SpecsAndCompliance } from '@/components/landing/SpecsAndCompliance';
import { PricingAndCta } from '@/components/landing/PricingAndCta';
import { LandingFooter } from '@/components/landing/LandingFooter';

gsap.registerPlugin(ScrollTrigger);

interface LandingProps {
  onLaunchDashboard: () => void;
  onOpenLogin: () => void;
}

export const Landing = ({ onLaunchDashboard, onOpenLogin }: LandingProps) => {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero entrance animations
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('.hero-badge', {
        y: -20,
        opacity: 0,
        duration: 0.6,
        delay: 0.1,
      })
        .from(
          '.hero-title',
          {
            y: 35,
            opacity: 0,
            duration: 0.9,
          },
          '-=0.3'
        )
        .from(
          '.hero-subtitle',
          {
            y: 25,
            opacity: 0,
            duration: 0.7,
          },
          '-=0.5'
        )
        .from(
          '.hero-pills',
          {
            scale: 0.95,
            opacity: 0,
            duration: 0.6,
          },
          '-=0.4'
        )
        .from(
          '.hero-actions',
          {
            y: 20,
            opacity: 0,
            duration: 0.6,
          },
          '-=0.3'
        )
        .from(
          '.hero-hud',
          {
            y: 40,
            opacity: 0,
            duration: 0.9,
            scale: 0.98,
          },
          '-=0.4'
        );

      // Parallax scroll effects on decorative elements
      gsap.utils.toArray<HTMLElement>('.gsap-fade-up').forEach((elem) => {
        gsap.from(elem, {
          scrollTrigger: {
            trigger: elem,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
          y: 40,
          opacity: 0,
          duration: 0.8,
          ease: 'power2.out',
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const scrollToSandbox = () => {
    const el = document.getElementById('sandbox');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div ref={pageRef} className="min-h-screen bg-[#070b09] text-foreground selection:bg-emerald-500 selection:text-black overflow-x-hidden">
      {/* Dynamic Background Formulas & Glowing Lights */}
      <FloatingFormulas />

      {/* Main Navigation Header */}
      <LandingHeader onLaunchDashboard={onLaunchDashboard} onOpenLogin={onOpenLogin} />

      {/* Hero Section with Interactive Live Radar */}
      <InteractiveRadarHero
        onLaunchDashboard={onLaunchDashboard}
        onScrollToSandbox={scrollToSandbox}
      />

      {/* GSAP Scroll Pinned Architecture Section */}
      <PinnedHowItWorks />

      {/* Acoustic Models Grid */}
      <SoundModelsMatrix />

      {/* Live Audio Lab Sandbox */}
      <InteractiveAudioSandbox />

      {/* Specs, Protocols & Compliance */}
      <SpecsAndCompliance />

      {/* Pricing & High-Voltage CTA */}
      <PricingAndCta onLaunchDashboard={onLaunchDashboard} onOpenLogin={onOpenLogin} />

      {/* Footer & Status Bar */}
      <LandingFooter onLaunchDashboard={onLaunchDashboard} onOpenLogin={onOpenLogin} />
    </div>
  );
};

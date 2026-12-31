// Web Audio API Sound Synthesizer for Interactive Landing Page Demos

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type SoundType = 'honk' | 'engine' | 'siren' | 'glass' | 'screech' | 'ambient';

export function playSyntheticSound(type: SoundType, onDecibelUpdate?: (db: number) => void): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (type === 'honk') {
    // Dual-tone realistic European/US car horn (420Hz + 480Hz with rich harmonics)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(420, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(505, now);
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(840, now);

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.35, now + 0.05);
    gainNode.gain.setValueAtTime(0.35, now + 0.7);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.95);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    osc3.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + 1.0);
    osc2.stop(now + 1.0);
    osc3.stop(now + 1.0);

    if (onDecibelUpdate) {
      onDecibelUpdate(88.4);
      setTimeout(() => onDecibelUpdate(84.2), 300);
      setTimeout(() => onDecibelUpdate(42.0), 1000);
    }
  } else if (type === 'engine') {
    // Heavy truck / sports car revving rumble (low sub-bass + filtered noise)
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(65, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.6);
    osc.frequency.exponentialRampToValueAtTime(75, now + 1.4);

    gainNode.gain.setValueAtTime(0.01, now);
    gainNode.gain.linearRampToValueAtTime(0.3, now + 0.3);
    gainNode.gain.linearRampToValueAtTime(0.4, now + 0.7);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 1.5);

    if (onDecibelUpdate) {
      onDecibelUpdate(76.8);
      setTimeout(() => onDecibelUpdate(82.5), 600);
      setTimeout(() => onDecibelUpdate(40.0), 1600);
    }
  } else if (type === 'siren') {
    // Emergency vehicle wail siren (700Hz to 1400Hz frequency modulation)
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(700, now);
    osc.frequency.linearRampToValueAtTime(1350, now + 0.6);
    osc.frequency.linearRampToValueAtTime(700, now + 1.2);
    osc.frequency.linearRampToValueAtTime(1350, now + 1.8);

    gainNode.gain.setValueAtTime(0.01, now);
    gainNode.gain.linearRampToValueAtTime(0.25, now + 0.1);
    gainNode.gain.setValueAtTime(0.25, now + 1.7);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 2.0);

    if (onDecibelUpdate) {
      onDecibelUpdate(91.2);
      setTimeout(() => onDecibelUpdate(94.8), 600);
      setTimeout(() => onDecibelUpdate(38.0), 2100);
    }
  } else if (type === 'screech') {
    // Tire screech / high pitch friction
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(2200, now);
    osc.frequency.linearRampToValueAtTime(1600, now + 0.8);

    gainNode.gain.setValueAtTime(0.01, now);
    gainNode.gain.linearRampToValueAtTime(0.2, now + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.9);

    if (onDecibelUpdate) {
      onDecibelUpdate(85.0);
      setTimeout(() => onDecibelUpdate(39.0), 1000);
    }
  } else if (type === 'glass') {
    // High frequency transient impulse
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(3200, now);
    osc.frequency.exponentialRampToValueAtTime(500, now + 0.35);

    gainNode.gain.setValueAtTime(0.3, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.4);

    if (onDecibelUpdate) {
      onDecibelUpdate(96.0);
      setTimeout(() => onDecibelUpdate(37.0), 500);
    }
  } else {
    // Ambient calm tone
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);

    gainNode.gain.setValueAtTime(0.01, now);
    gainNode.gain.linearRampToValueAtTime(0.06, now + 0.2);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.8);

    if (onDecibelUpdate) {
      onDecibelUpdate(35.2);
    }
  }
}

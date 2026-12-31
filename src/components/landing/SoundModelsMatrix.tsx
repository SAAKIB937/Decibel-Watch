import { useState } from 'react';
import {
  Car,
  Zap,
  AlertTriangle,
  Volume2,
  Sparkles,
  Shield,
  Layers,
  Radio,
  Play,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { playSyntheticSound, SoundType } from '@/lib/soundSynth';

export const SoundModelsMatrix = () => {
  const [activeModel, setActiveModel] = useState<string | null>(null);
  const [modelDb, setModelDb] = useState<Record<string, number>>({});

  const models = [
    {
      id: 'honk',
      type: 'honk' as SoundType,
      title: 'Vehicle Horn Honk',
      category: 'TRAFFIC INTELLIGENCE',
      icon: Car,
      accuracy: '99.4%',
      latency: '<24ms',
      frequency: '380Hz – 520Hz (Dual Harmonic)',
      description:
        'Detects short and continuous vehicle horns in dense traffic, ignoring general engine idle and road noise.',
      color: 'emerald',
      sampleDb: 88.4,
    },
    {
      id: 'engine',
      type: 'engine' as SoundType,
      title: 'Excessive Acceleration & Revving',
      category: 'NOISE ORDINANCE',
      icon: Zap,
      accuracy: '98.1%',
      latency: '<28ms',
      frequency: '50Hz – 220Hz (Sub-harmonic Rumble)',
      description:
        'Isolates loud exhaust modifications, high-RPM engine acceleration, and illegal street racing acoustics.',
      color: 'amber',
      sampleDb: 82.5,
    },
    {
      id: 'siren',
      type: 'siren' as SoundType,
      title: 'Emergency Vehicle Siren',
      category: 'PUBLIC SAFETY',
      icon: AlertTriangle,
      accuracy: '99.8%',
      latency: '<20ms',
      frequency: '700Hz – 1.4kHz (Modulated Sweep)',
      description:
        'Recognizes police, ambulance, and fire rescue sirens to correlate intersection activity and clear pathways.',
      color: 'red',
      sampleDb: 94.8,
    },
    {
      id: 'glass',
      type: 'glass' as SoundType,
      title: 'Glass Break & Impact Burst',
      category: 'PERIMETER DEFENSE',
      icon: Shield,
      accuracy: '97.6%',
      latency: '<18ms',
      frequency: '2.8kHz – 8.0kHz (Transient)',
      description:
        'Immediate perimeter security detection for window shattering, forced entry strikes, and structural impacts.',
      color: 'blue',
      sampleDb: 96.0,
    },
    {
      id: 'screech',
      type: 'screech' as SoundType,
      title: 'Tire Screech & Hard Braking',
      category: 'COLLISION PREDICTION',
      icon: Radio,
      accuracy: '98.7%',
      latency: '<22ms',
      frequency: '1.2kHz – 2.6kHz (Friction)',
      description:
        'Identifies sudden tire friction on asphalt to trigger CCTV recording seconds prior to potential vehicle impact.',
      color: 'teal',
      sampleDb: 85.0,
    },
    {
      id: 'ambient',
      type: 'ambient' as SoundType,
      title: 'Decibel Threshold Breach',
      category: 'COMPLIANCE AUDIT',
      icon: Volume2,
      accuracy: '100%',
      latency: '<15ms',
      frequency: '20Hz – 20kHz (Full SPL Band)',
      description:
        'Monitors average sound levels (Leq) against customizable municipal limits for industrial, residential, and commercial zones.',
      color: 'purple',
      sampleDb: 74.0,
    },
  ];

  const handleTestSound = (modelId: string, type: SoundType) => {
    setActiveModel(modelId);
    playSyntheticSound(type, (db) => {
      setModelDb((prev) => ({ ...prev, [modelId]: db }));
    });

    setTimeout(() => {
      setActiveModel(null);
    }, 1800);
  };

  return (
    <section id="sound-models" className="py-24 relative overflow-hidden bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-950/50 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            <span>NEURAL ACOUSTIC MATRIX</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Specialized Detection Models for{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
              Critical Sounds
            </span>
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 font-sans">
            Every model runs at the edge with sub-30ms inference. Click "Test Acoustic Trigger" on any card below to listen and simulate the live detection engine:
          </p>
        </div>

        {/* Models Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {models.map((model) => {
            const Icon = model.icon;
            const isPlaying = activeModel === model.id;
            const currentDecibel = modelDb[model.id] || model.sampleDb;

            return (
              <div
                key={model.id}
                className={`group p-6 rounded-2xl bg-card/90 border transition-all duration-300 backdrop-blur-xl relative flex flex-col justify-between ${
                  isPlaying
                    ? 'border-emerald-400 shadow-[0_0_30px_rgba(34,197,94,0.35)] scale-[1.02] bg-emerald-950/20'
                    : 'border-white/10 hover:border-emerald-500/40 hover:bg-card'
                }`}
              >
                <div>
                  {/* Top Badge & Icon */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white/5 border border-white/10 text-zinc-300">
                      {model.category}
                    </span>

                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                        isPlaying
                          ? 'bg-emerald-500 text-black border-emerald-400 animate-pulse'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 group-hover:scale-110 transition-transform'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors">
                    {model.title}
                  </h3>
                  <p className="text-xs text-zinc-400 font-sans leading-relaxed mb-6">
                    {model.description}
                  </p>

                  {/* Stats Row */}
                  <div className="grid grid-cols-2 gap-2 py-3 px-3.5 rounded-xl bg-black/40 border border-white/5 mb-6 text-xs font-mono">
                    <div>
                      <div className="text-[10px] text-zinc-500 uppercase">Accuracy</div>
                      <div className="text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        {model.accuracy}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-zinc-500 uppercase">Latency</div>
                      <div className="text-white font-bold">{model.latency}</div>
                    </div>
                    <div className="col-span-2 pt-2 border-t border-white/5">
                      <div className="text-[10px] text-zinc-500 uppercase">Spectrum</div>
                      <div className="text-zinc-300 text-[11px] truncate">{model.frequency}</div>
                    </div>
                  </div>
                </div>

                {/* Interactive Test Action */}
                <button
                  onClick={() => handleTestSound(model.id, model.type)}
                  className={`w-full py-2.5 px-4 rounded-xl border text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
                    isPlaying
                      ? 'bg-emerald-500 text-black border-emerald-400 shadow-[0_0_15px_rgba(34,197,94,0.6)]'
                      : 'bg-white/5 hover:bg-emerald-500/20 text-white hover:text-emerald-300 border-white/10 hover:border-emerald-500/40'
                  }`}
                >
                  <Play className={`w-3.5 h-3.5 ${isPlaying ? 'fill-current animate-spin' : ''}`} />
                  <span>{isPlaying ? `TESTING: ${currentDecibel.toFixed(1)} dB` : 'Test Acoustic Trigger'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

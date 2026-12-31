import { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  AudioWaveform,
  Camera,
  Check,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FloatingFormulas } from '@/components/landing/FloatingFormulas';
import { PageBackdrop } from '@/components/layout/PageBackdrop';
import { useAuthStore } from '@/stores/authStore';
import { useToast } from '@/hooks/use-toast';
import heroImage from '@/assets/hero-login.jpg';

interface LoginProps {
  onBackToLanding?: () => void;
  onSuccess?: () => void;
}

const SPECTRUM_BARS = [24, 38, 52, 34, 68, 86, 62, 44, 78, 92, 66, 48, 72, 58, 36, 46, 28];

export const Login = ({ onBackToLanding, onSuccess }: LoginProps = {}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login, register } = useAuthStore();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(email, password);
      toast({
        title: 'Welcome back!',
        description: 'Successfully logged in to Decibel Watch',
      });
      onSuccess?.();
    } catch {
      toast({
        title: 'Login Failed',
        description: 'Invalid credentials. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await register(email, password, name);
      toast({
        title: 'Account Created!',
        description: 'Welcome to Decibel Watch',
      });
      onSuccess?.();
    } catch {
      toast({
        title: 'Registration Failed',
        description: 'Could not create account. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070b09] text-foreground">
      <PageBackdrop />

      {/* Subtle ambient equation drift matching the homepage */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-45">
        <FloatingFormulas />
      </div>

      <div className="relative z-10 grid min-h-screen lg:grid-cols-12">
        {/* Left Side - Homepage-matched Showcase */}
        <div className="relative hidden flex-col justify-between p-12 xl:p-16 lg:col-span-6 lg:flex border-r border-white/[0.08]">
          {/* Subtle background photo scrim */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src={heroImage}
              alt="Security monitoring"
              className="h-full w-full object-cover opacity-[0.14] mix-blend-luminosity"
            />
            <div className="absolute inset-0 bg-gradient-to-br from-[#070b09] via-[#070b09]/92 to-emerald-950/35" />
          </div>

          {/* Brand Top */}
          <div className="relative z-10 flex items-center justify-between">
            <button
              type="button"
              onClick={onBackToLanding}
              className="group flex items-center gap-3 text-left focus:outline-none"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 shadow-[0_0_18px_rgba(16,185,129,0.2)] transition-all group-hover:border-emerald-400 group-hover:bg-emerald-500/20">
                <Activity className="h-5 w-5 text-emerald-400" />
              </div>
              <span className="text-lg font-bold tracking-tight text-white">
                DECIBEL<span className="font-extrabold text-emerald-400">WATCH</span>
              </span>
            </button>

            {onBackToLanding && (
              <button
                type="button"
                onClick={onBackToLanding}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-4 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md transition-all hover:border-emerald-500/40 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Overview</span>
              </button>
            )}
          </div>

          {/* Main Editorial Copy */}
          <div className="relative z-10 my-auto max-w-xl py-10">
            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-white xl:text-5xl [text-wrap:balance]">
              Acoustic Intelligence for{' '}
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 bg-clip-text text-transparent">
                Every Camera Feed.
              </span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-zinc-300">
              Sign in to monitor live decibel levels, identify vehicle honks and sound anomalies,
              and export audit-ready compliance logs from one unified console.
            </p>

            {/* Acoustic Spectrum Motif Card */}
            <div className="mt-8 rounded-2xl border border-emerald-500/25 bg-black/50 p-5 backdrop-blur-xl">
              <div className="mb-3 flex items-center justify-between text-xs font-mono text-zinc-400">
                <span>Live acoustic spectrum</span>
                <span className="tabular-nums text-emerald-400">38.4 dB ambient</span>
              </div>
              <div className="flex h-12 items-end justify-between gap-1.5">
                {SPECTRUM_BARS.map((height, idx) => (
                  <div
                    key={idx}
                    className={`w-full rounded-t-sm ${
                      height > 80
                        ? 'bg-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.55)]'
                        : 'bg-emerald-500/65'
                    }`}
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Clean Hairline Feature List */}
            <div className="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              <div className="flex items-start gap-3.5 py-4">
                <AudioWaveform className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-semibold text-white">Real-Time Decibel Measurement</h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Continuous audio analysis with instant alerts when thresholds are exceeded.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-semibold text-white">Vehicle & Source Identification</h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Automated recognition of horns, people, and unidentified noise sources.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 py-4">
                <Camera className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-semibold text-white">Universal Camera Sources</h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Connect RTSP, HLS, DMSS, mobile IP cameras, webcams, or QR codes.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quiet Footer Note */}
          <div className="relative z-10 flex items-center justify-between text-xs font-mono text-zinc-500">
            <span>DecibelWatch Station Access</span>
            <span>End-to-end session security</span>
          </div>
        </div>

        {/* Right Side - Glassmorphic Auth Form */}
        <div className="relative flex flex-col items-center justify-center px-4 py-12 sm:px-8 lg:col-span-6">
          {/* Mobile Header Bar */}
          <div className="mb-8 flex w-full max-w-md items-center justify-between lg:hidden">
            <button
              type="button"
              onClick={onBackToLanding}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                <Activity className="h-4.5 w-4.5 text-emerald-400" />
              </div>
              <span className="text-base font-bold tracking-tight text-white">
                DECIBEL<span className="font-extrabold text-emerald-400">WATCH</span>
              </span>
            </button>

            {onBackToLanding && (
              <button
                type="button"
                onClick={onBackToLanding}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/60 px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-emerald-500/40 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Home</span>
              </button>
            )}
          </div>

          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0c120f]/90 p-7 sm:p-9 shadow-[0_24px_80px_rgba(0,0,0,0.75)] backdrop-blur-2xl">
            <div className="mb-7 space-y-2 text-center">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-white">
                Access Monitoring Console
              </h2>
              <p className="text-sm text-zinc-400">
                Sign in or create an operator account to manage your cameras.
              </p>
            </div>

            <Tabs defaultValue="login" className="w-full">
              <TabsList className="mb-6 grid w-full grid-cols-2">
                <TabsTrigger value="login">Sign In</TabsTrigger>
                <TabsTrigger value="register">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="mt-0">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email" className="text-xs font-medium text-zinc-300">
                      Email address
                    </Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="operator@decibelwatch.io"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password" className="text-xs font-medium text-zinc-300">
                      Password
                    </Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="group mt-2 flex w-full items-center justify-between rounded-full bg-white py-2 pl-6 pr-2 text-sm font-semibold text-black shadow-[0_0_24px_rgba(16,185,129,0.28)] transition-all duration-200 hover:bg-zinc-100 hover:shadow-[0_0_32px_rgba(16,185,129,0.5)] disabled:opacity-60"
                  >
                    <span>{isLoading ? 'Authenticating...' : 'Sign In to Console'}</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-black shadow-[0_0_12px_rgba(16,185,129,0.65)] transition-transform duration-200 group-hover:rotate-45">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </button>
                </form>
              </TabsContent>

              <TabsContent value="register" className="mt-0">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-name" className="text-xs font-medium text-zinc-300">
                      Full name
                    </Label>
                    <Input
                      id="register-name"
                      type="text"
                      placeholder="Alex Rivera"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-email" className="text-xs font-medium text-zinc-300">
                      Email address
                    </Label>
                    <Input
                      id="register-email"
                      type="email"
                      placeholder="operator@decibelwatch.io"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-password" className="text-xs font-medium text-zinc-300">
                      Password
                    </Label>
                    <Input
                      id="register-password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="group mt-2 flex w-full items-center justify-between rounded-full bg-white py-2 pl-6 pr-2 text-sm font-semibold text-black shadow-[0_0_24px_rgba(16,185,129,0.28)] transition-all duration-200 hover:bg-zinc-100 hover:shadow-[0_0_32px_rgba(16,185,129,0.5)] disabled:opacity-60"
                  >
                    <span>{isLoading ? 'Creating Account...' : 'Create Account'}</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-black shadow-[0_0_12px_rgba(16,185,129,0.65)] transition-transform duration-200 group-hover:rotate-45">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </button>
                </form>
              </TabsContent>
            </Tabs>

            <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-white/[0.08] bg-black/40 px-4 py-3 text-xs text-zinc-400">
              <Check className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>Camera streams and acoustic logs are restricted to authenticated operators.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

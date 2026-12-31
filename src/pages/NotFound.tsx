import { useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PageBackdrop } from '@/components/layout/PageBackdrop';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      '404 Error: User attempted to access non-existent route:',
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#070b09] px-6">
      <PageBackdrop />
      <div className="dw-surface relative z-10 w-full max-w-md rounded-3xl p-10 text-center">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
          Signal Lost
        </p>
        <h1 className="mb-3 bg-gradient-to-b from-white to-emerald-200/80 bg-clip-text font-mono text-6xl font-semibold tracking-tight text-transparent tabular-nums">
          404
        </h1>
        <p className="mb-7 text-sm leading-relaxed text-zinc-400">
          The page you requested could not be found on DecibelWatch.
        </p>
        <a
          href="/"
          className="inline-flex h-11 items-center gap-3 rounded-full bg-white pl-5 pr-2 text-sm font-medium text-black shadow-[0_8px_28px_rgba(16,185,129,0.22)] transition-colors hover:bg-zinc-200"
        >
          <span>Return to Home</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-black">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </a>
      </div>
    </div>
  );
};

export default NotFound;

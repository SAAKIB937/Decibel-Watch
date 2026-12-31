import { Activity, ArrowLeft, Home, LogOut, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/authStore';
import { SettingsDialog } from '@/components/features/SettingsDialog';
import { DownloadReportButton } from '@/components/features/DownloadReportButton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface HeaderProps {
  onBackToLanding?: () => void;
  onOpenLogin?: () => void;
}

export const Header = ({ onBackToLanding, onOpenLogin }: HeaderProps) => {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    if (onOpenLogin) {
      onOpenLogin();
    } else if (onBackToLanding) {
      onBackToLanding();
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#070b09]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left: Brand & Back to Landing */}
        <div className="flex min-w-0 items-center gap-3">
          {onBackToLanding && (
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-300"
              title="Return to Landing Page"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Home</span>
            </button>
          )}

          <button
            type="button"
            onClick={onBackToLanding}
            className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none"
            title={onBackToLanding ? 'Return to Landing Page' : undefined}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.18)] transition-colors group-hover:border-emerald-400 group-hover:bg-emerald-500/20">
              <Activity className="h-5 w-5 text-emerald-400" />
            </div>
            <span className="whitespace-nowrap text-base font-bold tracking-tight text-white sm:text-lg">
              DECIBEL<span className="font-extrabold text-emerald-400">WATCH</span>
            </span>
          </button>
        </div>

        {/* Right: Actions & Account */}
        <div className="flex shrink-0 items-center gap-2">
          <DownloadReportButton size="sm" variant="outline" className="hidden md:inline-flex" />
          <div className="hidden sm:block">
            <SettingsDialog />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-9 gap-2 border-white/15 bg-white/[0.04] pl-2.5 pr-3 text-xs text-zinc-200 hover:border-emerald-500/40 hover:bg-white/[0.08]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                  <User className="h-3.5 w-3.5" />
                </span>
                <span className="hidden max-w-[110px] truncate font-medium lg:inline">
                  {user?.name || 'Operator'}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel className="pb-1">
                <p className="truncate text-sm font-semibold text-white">
                  {user?.name || 'Operator'}
                </p>
                <p className="truncate text-xs font-normal text-zinc-400">
                  {user?.email || 'Live monitoring session'}
                </p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/10" />
              {onBackToLanding && (
                <DropdownMenuItem onClick={onBackToLanding}>
                  <Home className="mr-2 h-4 w-4 text-emerald-400" />
                  Landing Page
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-red-400 focus:bg-red-500/15 focus:text-red-300"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

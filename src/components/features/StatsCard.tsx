import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  accent?: 'emerald' | 'amber' | 'red';
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

export const StatsCard = ({
  title,
  value,
  icon: Icon,
  accent = 'emerald',
  trend,
}: StatsCardProps) => {
  const iconTone =
    accent === 'red'
      ? 'border-red-500/30 bg-red-500/10 text-red-400'
      : accent === 'amber'
      ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
      : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400';

  const valueTone =
    accent === 'red'
      ? 'text-red-400'
      : accent === 'amber'
      ? 'text-amber-400'
      : 'text-white';

  return (
    <div className="dw-surface-interactive p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-zinc-400">{title}</p>
          <p className={`mt-2 font-mono text-3xl font-bold tracking-tight tabular-nums ${valueTone}`}>
            {value}
          </p>
          {trend && (
            <p
              className={`mt-2 font-mono text-xs tabular-nums ${
                trend.isPositive ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}% from last hour
            </p>
          )}
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${iconTone}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
};

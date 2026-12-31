import { useState } from 'react';
import {
  Bell,
  BellOff,
  Car,
  Check,
  ChevronDown,
  ChevronUp,
  Phone,
  Trash2,
  User,
  Volume2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCameraStore } from '@/stores/cameraStore';
import { formatDistanceToNow } from 'date-fns';

export const AlertPanel = () => {
  const { alerts, acknowledgeAlert, clearAllAlerts } = useCameraStore();
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null);
  const unacknowledgedCount = alerts.filter((a) => !a.acknowledged).length;

  return (
    <div className="dw-surface flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/[0.08] p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
              unacknowledgedCount > 0
                ? 'border-red-500/35 bg-red-500/10 text-red-400'
                : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400'
            }`}
          >
            <Bell className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Acoustic Alerts</h3>
            <p className="font-mono text-xs text-zinc-400 tabular-nums">
              {unacknowledgedCount} unacknowledged
            </p>
          </div>
        </div>

        {alerts.length > 0 && (
          <Button
            size="sm"
            variant="ghost"
            onClick={clearAllAlerts}
            className="h-8 gap-1.5 px-3 text-xs text-zinc-400 hover:bg-red-500/10 hover:text-red-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1 p-4">
        {alerts.length === 0 ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-zinc-500">
              <BellOff className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-zinc-300">No alerts recorded</p>
            <p className="mt-1 max-w-[220px] text-xs text-zinc-500">
              Threshold breaches and recognized sound events will appear here in real time.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.08] bg-black/30">
            {alerts.map((alert) => {
              const isExpanded = expandedAlert === alert.id;
              const hasVehicleData = !!alert.vehicleData;
              const isAkib =
                alert.sourceLabel?.toLowerCase() === 'akib' ||
                alert.personData?.name?.toLowerCase() === 'akib';
              const isHuman =
                alert.sourceLabel?.toLowerCase() === 'human' ||
                (alert.detectionType === 'human' && !isAkib);
              const isUnidentified =
                alert.sourceLabel?.toLowerCase() === 'unidentified' ||
                alert.detectionType === 'unidentified';

              const sourceSummary = isAkib
                ? 'Akib (registered face)'
                : isHuman
                ? 'Human'
                : isUnidentified
                ? 'Unidentified'
                : alert.detectionType === 'honk'
                ? 'Vehicle horn'
                : alert.detectionType === 'car'
                ? 'Vehicle'
                : alert.sourceLabel || 'Acoustic spike';

              return (
                <div
                  key={alert.id}
                  className={`p-3.5 transition-colors ${
                    alert.acknowledged
                      ? 'opacity-55 hover:opacity-80'
                      : 'bg-red-500/[0.04] hover:bg-red-500/[0.08]'
                  } ${hasVehicleData ? 'cursor-pointer' : ''}`}
                  onClick={() => hasVehicleData && setExpandedAlert(isExpanded ? null : alert.id)}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-semibold text-white">{alert.cameraName}</span>
                        <span className="text-zinc-600" aria-hidden="true">·</span>
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-medium ${
                            isAkib
                              ? 'text-emerald-400'
                              : isHuman
                              ? 'text-amber-400'
                              : isUnidentified
                              ? 'text-zinc-400'
                              : alert.detectionType === 'honk'
                              ? 'text-amber-400'
                              : 'text-red-400'
                          }`}
                        >
                          {(isAkib || isHuman) && <User className="h-3 w-3" />}
                          {alert.detectionType === 'car' && <Car className="h-3 w-3" />}
                          {sourceSummary}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs text-zinc-400 tabular-nums">
                        <span className="inline-flex items-center gap-1 text-zinc-200">
                          <Volume2 className="h-3 w-3 text-red-400" />
                          {alert.decibel} dB
                        </span>
                        <span className="text-zinc-600" aria-hidden="true">·</span>
                        <span className="font-sans text-zinc-500">
                          {formatDistanceToNow(alert.timestamp, { addSuffix: true })}
                        </span>
                      </div>

                      {(alert.sourceLabel || hasVehicleData) && (
                        <div className="mt-1.5 font-mono text-xs text-zinc-300">
                          Source:{' '}
                          <span className="font-semibold text-red-400">
                            {alert.sourceLabel || alert.vehicleData?.numberPlate}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {hasVehicleData && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-zinc-400 hover:text-white"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedAlert(isExpanded ? null : alert.id);
                          }}
                          title="Toggle details"
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                      )}
                      {!alert.acknowledged && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-zinc-400 hover:bg-emerald-500/15 hover:text-emerald-400"
                          onClick={(e) => {
                            e.stopPropagation();
                            acknowledgeAlert(alert.id);
                          }}
                          title="Acknowledge alert"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {isExpanded && alert.vehicleData && (
                    <div
                      className="mt-3 space-y-2.5 border-t border-white/[0.08] pt-3 text-xs text-zinc-300"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {alert.vehicleData.plateImageUrl && (
                        <div className="overflow-hidden rounded-xl border border-white/10">
                          <img
                            src={alert.vehicleData.plateImageUrl}
                            alt="Number plate"
                            className="h-24 w-full object-cover"
                          />
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-zinc-400">
                        <span>{alert.timestamp.toLocaleString()}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {alert.vehicleData.confidence}% match
                        </span>
                      </div>

                      {alert.vehicleData.ownerName && (
                        <div className="flex items-center gap-2">
                          <User className="h-3.5 w-3.5 text-zinc-500" />
                          <span className="font-medium text-white">
                            {alert.vehicleData.ownerName}
                          </span>
                        </div>
                      )}

                      {alert.vehicleData.ownerContact && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-3.5 w-3.5 text-zinc-500" />
                          <span className="font-mono text-zinc-300">
                            {alert.vehicleData.ownerContact}
                          </span>
                        </div>
                      )}

                      {(alert.vehicleData.vehicleType ||
                        alert.vehicleData.color ||
                        alert.vehicleData.model) && (
                        <div className="text-zinc-400">
                          {[
                            alert.vehicleData.vehicleType,
                            alert.vehicleData.color,
                            alert.vehicleData.model,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      )}

                      {alert.vehicleData.notes && (
                        <p className="border-t border-white/[0.06] pt-2 text-zinc-400">
                          {alert.vehicleData.notes}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};

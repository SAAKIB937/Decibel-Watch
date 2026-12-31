import { useState } from 'react';
import { Download, FileSpreadsheet, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCameraStore } from '@/stores/cameraStore';
import { useToast } from '@/hooks/use-toast';

interface DownloadReportButtonProps {
  variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
}

export const DownloadReportButton = ({
  variant = 'outline',
  size = 'sm',
  className = '',
}: DownloadReportButtonProps) => {
  const [isExporting, setIsExporting] = useState(false);
  const { cameras, alerts, decibelLogs, settings } = useCameraStore();
  const { toast } = useToast();

  const handleDownloadReport = () => {
    setIsExporting(true);

    try {
      const now = new Date();
      const rows: string[][] = [
        [
          'Timestamp (ISO)',
          'Timestamp (Local)',
          'Camera ID',
          'Camera Name',
          'Location',
          'Decibel Level (dB)',
          'Configured Threshold (dB)',
          'Audit Status',
          'Identified Source / Person',
          'Log Type',
        ],
      ];

      // Helper to safely escape CSV cell content
      const escapeCsv = (val: string | number | undefined | null) => {
        if (val === undefined || val === null) return '""';
        const str = String(val).replace(/"/g, '""');
        return `"${str}"`;
      };

      let exportedCount = 0;

      // 1. Append periodic acoustic decibel logs
      if (decibelLogs.length > 0) {
        decibelLogs.forEach((log) => {
          const logDate = new Date(log.timestamp);
          rows.push([
            escapeCsv(logDate.toISOString()),
            escapeCsv(logDate.toLocaleString()),
            escapeCsv(log.cameraId),
            escapeCsv(log.cameraName),
            escapeCsv(log.location),
            escapeCsv(log.decibel),
            escapeCsv(log.threshold),
            escapeCsv(log.status),
            escapeCsv(log.sourceLabel || 'N/A'),
            escapeCsv('Periodic Measurement'),
          ]);
          exportedCount++;
        });
      }

      // 2. Append high decibel alert events
      if (alerts.length > 0) {
        alerts.forEach((alert) => {
          const alertDate = new Date(alert.timestamp);
          const sourceDetails = alert.personData?.name
            ? `Person: ${alert.personData.name} (${alert.personData.confidence}% match)`
            : alert.vehicleData?.numberPlate
            ? `Vehicle: ${alert.vehicleData.numberPlate}`
            : alert.sourceLabel || alert.detectionType;

          rows.push([
            escapeCsv(alertDate.toISOString()),
            escapeCsv(alertDate.toLocaleString()),
            escapeCsv(alert.cameraId),
            escapeCsv(alert.cameraName),
            escapeCsv('Audit Event Log'),
            escapeCsv(alert.decibel),
            escapeCsv(settings.noiseThreshold),
            escapeCsv('ALERT_EXCEEDED'),
            escapeCsv(sourceDetails),
            escapeCsv('Noise Alert Event'),
          ]);
          exportedCount++;
        });
      }

      // 3. Fallback: If no logs stored yet, capture current live snapshot of all cameras
      if (exportedCount === 0) {
        cameras.forEach((cam) => {
          const status =
            cam.currentDecibel >= settings.noiseThreshold
              ? 'ALERT_EXCEEDED'
              : cam.currentDecibel >= settings.noiseThreshold - 10
              ? 'ELEVATED'
              : 'NORMAL';

          rows.push([
            escapeCsv(now.toISOString()),
            escapeCsv(now.toLocaleString()),
            escapeCsv(cam.id),
            escapeCsv(cam.name),
            escapeCsv(cam.location),
            escapeCsv(cam.currentDecibel),
            escapeCsv(settings.noiseThreshold),
            escapeCsv(status),
            escapeCsv(cam.sourceType === 'webcam' ? 'Live Microphone' : 'Live Camera Stream'),
            escapeCsv('Live Snapshot'),
          ]);
          exportedCount++;
        });
      }

      // Construct CSV content
      const csvContent = rows.map((row) => row.join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);

      // Generate filename with timestamp
      const timestampStr = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const filename = `Decibel_Watch_Audit_Report_${timestampStr}.csv`;

      // Trigger download
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: 'Report Downloaded',
        description: `Exported ${exportedCount} decibel log entries to ${filename}`,
      });
    } catch (err) {
      console.error('Failed to export CSV report:', err);
      toast({
        title: 'Export Error',
        description: 'Unable to generate CSV report file.',
        variant: 'destructive',
      });
    } finally {
      setTimeout(() => setIsExporting(false), 800);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      className={`gap-1.5 whitespace-nowrap shrink-0 transition-all ${className}`}
      onClick={handleDownloadReport}
      disabled={isExporting}
      title="Download acoustic decibel logs & audit report as CSV"
    >
      {isExporting ? (
        <Check className="h-4 w-4 text-emerald-400" />
      ) : (
        <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
      )}
      <span>{isExporting ? 'Exporting...' : 'Download CSV'}</span>
    </Button>
  );
};

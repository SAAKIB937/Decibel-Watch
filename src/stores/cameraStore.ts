import { create } from 'zustand';
import type { Camera, Alert, CameraConnection, CameraSize, DecibelLogEntry } from '@/types/camera';

export interface NoiseSettings {
  noiseThreshold: number; // default 65 dB
  sensitivity: number; // default 1.0 multiplier
  enableSimulatedNoise: boolean; // default true for demo
  webcamAutoDetectOnNoise: boolean; // default true (only triggers above threshold)
}

interface CameraStore {
  cameras: Camera[];
  alerts: Alert[];
  decibelLogs: DecibelLogEntry[];
  settings: NoiseSettings;
  addCamera: (connection: CameraConnection, name: string, location: string) => void;
  removeCamera: (id: string) => void;
  updateCameraSize: (id: string, size: CameraSize) => void;
  acknowledgeAlert: (alertId: string) => void;
  clearAllAlerts: () => void;
  addAlert: (alert: Omit<Alert, 'id'>) => void;
  addDecibelLog: (entry: Omit<DecibelLogEntry, 'id'>) => void;
  clearDecibelLogs: () => void;
  updateSettings: (newSettings: Partial<NoiseSettings>) => void;
}

const mockCameras: Camera[] = [
  {
    id: '1',
    name: 'CAM-01',
    location: 'Parking Lot',
    sourceType: 'demo',
    streamUrl: 'demo',
    isActive: true,
    currentDecibel: 38.5,
    isRecording: true,
    alertTriggered: false,
    size: 'medium',
    detections: [],
  },
  {
    id: '2',
    name: 'CAM-02',
    location: 'Main Entrance',
    sourceType: 'demo',
    streamUrl: 'demo',
    isActive: true,
    currentDecibel: 32.1,
    isRecording: true,
    alertTriggered: false,
    size: 'medium',
    detections: [],
  },
  {
    id: '3',
    name: 'CAM-03',
    location: 'Lobby',
    sourceType: 'demo',
    streamUrl: 'demo',
    isActive: true,
    currentDecibel: 42.4,
    isRecording: true,
    alertTriggered: false,
    size: 'medium',
    detections: [],
  },
  {
    id: '4',
    name: 'CAM-04',
    location: 'Server Room',
    sourceType: 'demo',
    streamUrl: 'demo',
    isActive: true,
    currentDecibel: 34.8,
    isRecording: true,
    alertTriggered: false,
    size: 'medium',
    detections: [],
  },
];

export const useCameraStore = create<CameraStore>((set) => ({
  cameras: mockCameras,
  alerts: [],
  decibelLogs: [],
  settings: {
    noiseThreshold: 65,
    sensitivity: 1.0,
    enableSimulatedNoise: true,
    webcamAutoDetectOnNoise: true,
  },
  
  updateSettings: (newSettings) => {
    set((state) => ({
      settings: { ...state.settings, ...newSettings },
    }));
  },
  
  addCamera: (connection, name, location) => {
    let streamUrl = connection.url || '';
    if (connection.type === 'webcam') {
      streamUrl = connection.deviceId || 'default-webcam';
    } else if (connection.type === 'dmss') {
      const cfg = connection.dmssConfig;
      streamUrl = cfg ? `dmss://${cfg.host}:${cfg.port}/ch${cfg.channel}` : 'dmss-stream';
    } else if (connection.type === 'qr') {
      streamUrl = connection.qrData || 'qr-stream';
    } else if (!streamUrl) {
      streamUrl = 'live-stream';
    }

    const newCamera: Camera = {
      id: Date.now().toString(),
      name,
      location,
      sourceType: connection.type,
      streamUrl,
      isActive: true,
      currentDecibel: 32,
      isRecording: true,
      alertTriggered: false,
      size: 'medium',
      detections: [],
      connectionDetails: connection,
    };
    
    set((state) => ({
      cameras: [...state.cameras, newCamera],
    }));
  },
  
  removeCamera: (id) => {
    set((state) => ({
      cameras: state.cameras.filter(cam => cam.id !== id),
    }));
  },
  
  updateCameraSize: (id, size) => {
    set((state) => ({
      cameras: state.cameras.map(cam =>
        cam.id === id ? { ...cam, size } : cam
      ),
    }));
  },
  
  acknowledgeAlert: (alertId) => {
    set((state) => ({
      alerts: state.alerts.map(alert =>
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      ),
    }));
  },
  
  clearAllAlerts: () => {
    set({ alerts: [] });
  },
  
  addAlert: (alert) => {
    const newAlert: Alert = {
      ...alert,
      id: Date.now().toString() + Math.random(),
    };
    
    set((state) => ({
      alerts: [newAlert, ...state.alerts],
    }));
  },

  addDecibelLog: (entry) => {
    const newLog: DecibelLogEntry = {
      ...entry,
      id: Date.now().toString() + Math.random(),
    };

    set((state) => {
      // Keep up to 1000 latest entries in memory for smooth performance
      const updated = [newLog, ...state.decibelLogs];
      return {
        decibelLogs: updated.length > 1000 ? updated.slice(0, 1000) : updated,
      };
    });
  },

  clearDecibelLogs: () => {
    set({ decibelLogs: [] });
  },
}));

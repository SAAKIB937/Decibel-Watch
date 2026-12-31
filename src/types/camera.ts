export type CameraSourceType = 'rtsp' | 'dmss' | 'webcam' | 'qr' | 'demo';

export interface Camera {
  id: string;
  name: string;
  location: string;
  sourceType: CameraSourceType;
  streamUrl: string;
  isActive: boolean;
  currentDecibel: number;
  isRecording: boolean;
  alertTriggered: boolean;
  size: CameraSize;
  detections: Detection[];
  connectionDetails?: CameraConnection;
}

export interface Detection {
  id: string;
  cameraId: string;
  timestamp: Date;
  decibel: number;
  detectionType: 'car' | 'honk' | 'human' | 'unidentified' | 'general';
  sourceLabel?: string;
  confidence: number;
}

export interface Alert {
  id: string;
  cameraId: string;
  cameraName: string;
  timestamp: Date;
  decibel: number;
  detectionType: 'car' | 'honk' | 'human' | 'unidentified' | 'general';
  sourceLabel?: string;
  acknowledged: boolean;
  personData?: {
    name: string;
    confidence: number;
    isRegistered: boolean;
  };
  vehicleData?: {
    numberPlate: string;
    ownerName?: string;
    ownerContact?: string;
    vehicleType?: string;
    color?: string;
    model?: string;
    notes?: string;
    plateImageUrl?: string;
    confidence: number;
    isRegistered: boolean;
  };
}

export type CameraSize = 'small' | 'medium' | 'large';

export interface DecibelLogEntry {
  id: string;
  cameraId: string;
  cameraName: string;
  location: string;
  timestamp: Date;
  decibel: number;
  threshold: number;
  status: 'NORMAL' | 'ELEVATED' | 'ALERT_EXCEEDED';
  sourceLabel?: string;
}

export interface CameraConnection {
  type: CameraSourceType;
  url?: string;
  deviceId?: string;
  dmssConfig?: {
    host: string;
    port: number;
    username: string;
    password: string;
    channel: number;
  };
  qrData?: string;
}

export interface RegisteredVehicle {
  id: string;
  numberPlate: string;
  ownerName: string;
  ownerContact: string;
  vehicleType: 'car' | 'motorcycle' | 'truck' | 'other';
  color: string;
  model?: string;
  notes?: string;
  plateImageUrl: string;
  registeredAt: Date;
  lastDetected?: Date;
}

export interface DetectedVehicle {
  id: string;
  cameraId: string;
  timestamp: Date;
  numberPlate: string;
  confidence: number;
  boundingBox: BoundingBox;
  matchedVehicle?: RegisteredVehicle;
  honkDetected: boolean;
}

export interface DetectedSource {
  id: string;
  cameraId: string;
  timestamp: Date;
  sourceType: 'human' | 'vehicle' | 'unidentified';
  label: string;
  personName?: string;
  numberPlate?: string;
  confidence: number;
  boundingBox: BoundingBox;
  matchedVehicle?: RegisteredVehicle;
  decibel: number;
  noiseAlertTriggered: boolean;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

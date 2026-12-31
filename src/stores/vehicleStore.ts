import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RegisteredVehicle, DetectedVehicle, DetectedSource } from '@/types/vehicle';

interface VehicleStore {
  registeredVehicles: RegisteredVehicle[];
  detectedVehicles: (DetectedSource | DetectedVehicle)[];
  addVehicle: (vehicle: Omit<RegisteredVehicle, 'id' | 'registeredAt'>) => void;
  removeVehicle: (id: string) => void;
  updateVehicle: (id: string, updates: Partial<RegisteredVehicle>) => void;
  findVehicleByPlate: (numberPlate: string) => RegisteredVehicle | undefined;
  addDetection: (detection: DetectedSource | DetectedVehicle) => void;
  clearDetections: () => void;
}

export const useVehicleStore = create<VehicleStore>()(
  persist(
    (set, get) => ({
      registeredVehicles: [],
      detectedVehicles: [],

      addVehicle: (vehicle) => {
        const newVehicle: RegisteredVehicle = {
          ...vehicle,
          id: Date.now().toString(),
          registeredAt: new Date(),
        };
        set((state) => ({
          registeredVehicles: [...state.registeredVehicles, newVehicle],
        }));
      },

      removeVehicle: (id) => {
        set((state) => ({
          registeredVehicles: state.registeredVehicles.filter((v) => v.id !== id),
        }));
      },

      updateVehicle: (id, updates) => {
        set((state) => ({
          registeredVehicles: state.registeredVehicles.map((v) =>
            v.id === id ? { ...v, ...updates } : v
          ),
        }));
      },

      findVehicleByPlate: (numberPlate) => {
        const normalized = numberPlate.replace(/[^A-Z0-9]/g, '').toUpperCase();
        return get().registeredVehicles.find(
          (v) => v.numberPlate.replace(/[^A-Z0-9]/g, '').toUpperCase() === normalized
        );
      },

      addDetection: (detection) => {
        set((state) => ({
          detectedVehicles: [detection, ...state.detectedVehicles].slice(0, 100),
        }));
      },

      clearDetections: () => {
        set({ detectedVehicles: [] });
      },
    }),
    {
      name: 'vehicle-storage',
      partialize: (state) => ({ registeredVehicles: state.registeredVehicles }),
    }
  )
);

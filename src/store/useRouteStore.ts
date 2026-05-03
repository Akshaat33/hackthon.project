// ── Zustand Store – Route State Management ──

import { create } from "zustand";
import type {
  DeliveryLocation,
  RouteResult,
  FuelConfig,
} from "@/types";

interface RouteState {
  // State
  locations: DeliveryLocation[];
  routeResult: RouteResult | null;
  unoptimizedResult: RouteResult | null;
  fuelConfig: FuelConfig;
  isOptimizing: boolean;
  trafficAware: boolean;

  // Actions
  addLocation: (location: DeliveryLocation) => void;
  removeLocation: (id: string) => void;
  updateLocation: (id: string, updates: Partial<DeliveryLocation>) => void;
  setLocations: (locations: DeliveryLocation[]) => void;
  togglePriority: (id: string) => void;
  setRouteResult: (result: RouteResult | null) => void;
  setUnoptimizedResult: (result: RouteResult | null) => void;
  setFuelConfig: (config: Partial<FuelConfig>) => void;
  setIsOptimizing: (val: boolean) => void;
  setTrafficAware: (val: boolean) => void;
  reset: () => void;
}

const defaultFuelConfig: FuelConfig = {
  mileage: 15,
  fuelPrice: 100,
};

export const useRouteStore = create<RouteState>((set) => ({
  locations: [],
  routeResult: null,
  unoptimizedResult: null,
  fuelConfig: defaultFuelConfig,
  isOptimizing: false,
  trafficAware: false,

  addLocation: (location) =>
    set((state) => ({ locations: [...state.locations, location] })),

  removeLocation: (id) =>
    set((state) => ({
      locations: state.locations.filter((l) => l.id !== id),
    })),

  updateLocation: (id, updates) =>
    set((state) => ({
      locations: state.locations.map((l) =>
        l.id === id ? { ...l, ...updates } : l
      ),
    })),

  setLocations: (locations) => set({ locations }),

  togglePriority: (id) =>
    set((state) => ({
      locations: state.locations.map((l) =>
        l.id === id ? { ...l, isPriority: !l.isPriority } : l
      ),
    })),

  setRouteResult: (result) => set({ routeResult: result }),
  setUnoptimizedResult: (result) => set({ unoptimizedResult: result }),

  setFuelConfig: (config) =>
    set((state) => ({
      fuelConfig: { ...state.fuelConfig, ...config },
    })),

  setIsOptimizing: (val) => set({ isOptimizing: val }),
  setTrafficAware: (val) => set({ trafficAware: val }),

  reset: () =>
    set({
      locations: [],
      routeResult: null,
      unoptimizedResult: null,
      fuelConfig: defaultFuelConfig,
      isOptimizing: false,
      trafficAware: false,
    }),
}));

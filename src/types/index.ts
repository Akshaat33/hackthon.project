// ── SmartRoute AI – Type Definitions ──

export interface DeliveryLocation {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  isPriority: boolean;
}

export interface RouteLeg {
  from: DeliveryLocation;
  to: DeliveryLocation;
  distance: number; // in km
  duration: number; // in minutes
}

export interface RouteResult {
  orderedLocations: DeliveryLocation[];
  totalDistance: number; // in km
  totalTime: number; // in minutes
  legs: RouteLeg[];
}

export interface FuelConfig {
  mileage: number; // km per liter
  fuelPrice: number; // price per liter in ₹
}

export interface FuelResult {
  litersConsumed: number;
  totalCost: number;
}

export interface AnalyticsData {
  optimizedDistance: number;
  originalDistance: number;
  optimizedTime: number;
  originalTime: number;
  optimizedFuelCost: number;
  originalFuelCost: number;
  savingsPercentage: number;
}

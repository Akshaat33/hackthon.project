// ── Fuel Calculator Utilities ──

import type { FuelConfig, FuelResult } from "@/types";

/**
 * Calculate fuel consumed for a given distance and mileage.
 * @param distanceKm  Total distance in km
 * @param mileage     Vehicle mileage in km/L
 * @returns           Liters consumed
 */
export function calculateFuel(
  distanceKm: number,
  mileage: number
): number {
  if (mileage <= 0) return 0;
  return distanceKm / mileage;
}

/**
 * Calculate total fuel cost.
 * @param liters        Fuel consumed in liters
 * @param pricePerLiter Fuel price per liter (₹)
 * @returns             Total cost in ₹
 */
export function calculateFuelCost(
  liters: number,
  pricePerLiter: number
): number {
  return liters * pricePerLiter;
}

/**
 * Full fuel result from distance and config.
 */
export function getFuelResult(
  distanceKm: number,
  config: FuelConfig
): FuelResult {
  const litersConsumed = calculateFuel(distanceKm, config.mileage);
  const totalCost = calculateFuelCost(litersConsumed, config.fuelPrice);

  return {
    litersConsumed: Math.round(litersConsumed * 100) / 100,
    totalCost: Math.round(totalCost),
  };
}

/**
 * Calculate savings percentage between optimized and original costs.
 * Returns a value 0–100 (percentage saved).
 */
export function calculateSavings(
  optimizedCost: number,
  originalCost: number
): number {
  if (originalCost <= 0) return 0;
  return Math.round(((originalCost - optimizedCost) / originalCost) * 100);
}

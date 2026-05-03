// ── Route Calculation Service ──
//
// Orchestration layer that calls the route optimizer.
// When Google Maps API is available in a future step,
// this service will switch from Haversine-based distance
// to real road-network distances from the Directions API.

import type { DeliveryLocation, RouteResult } from "@/types";
import { optimizeRoute, calculateOriginalRoute } from "@/utils/routeOptimizer";

interface CalculateOptions {
  trafficAware?: boolean;
}

/**
 * Calculate the optimized route for the given locations.
 * Uses the nearest-neighbor greedy algorithm with Haversine distances.
 *
 * Returns a Promise so the signature stays async-ready for future
 * Google Maps API integration.
 */
export async function calculateOptimizedRoute(
  locations: DeliveryLocation[],
  options: CalculateOptions = {}
): Promise<RouteResult> {
  // Simulate a small delay to show loading state in UI
  await new Promise((resolve) => setTimeout(resolve, 600));

  return optimizeRoute(locations, {
    trafficAware: options.trafficAware,
  });
}

/**
 * Calculate the route in original (non-optimized) order.
 * Used as baseline for analytics comparison.
 */
export async function calculateUnoptimizedRoute(
  locations: DeliveryLocation[],
  options: CalculateOptions = {}
): Promise<RouteResult> {
  return calculateOriginalRoute(locations, options.trafficAware);
}

// ── Google Maps API Service ──

import type { DeliveryLocation } from "@/types";

/**
 * Get directions between multiple locations using Google Directions API.
 */
export async function getDirections(
  locations: DeliveryLocation[]
): Promise<unknown> {
  // TODO: Implement Google Directions API call
  return null;
}

/**
 * Get distance matrix between origins and destinations.
 */
export async function getDistanceMatrix(
  origins: DeliveryLocation[],
  destinations: DeliveryLocation[]
): Promise<unknown> {
  // TODO: Implement Google Distance Matrix API call
  return null;
}

/**
 * Geocode an address to lat/lng.
 */
export async function geocodeAddress(
  address: string
): Promise<{ lat: number; lng: number } | null> {
  // TODO: Implement geocoding
  return null;
}

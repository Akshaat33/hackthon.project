// ── Route Optimizer – Nearest Neighbor Algorithm ──
//
// Modular design: swap optimizeRoute() implementation to upgrade
// from nearest-neighbor to full TSP (2-opt, simulated annealing, etc.)
// without changing the rest of the codebase.

import type { DeliveryLocation, RouteLeg, RouteResult } from "@/types";

// ─── Haversine Distance ──────────────────────────────────────────

const EARTH_RADIUS_KM = 6371;

/**
 * Haversine distance between two lat/lng points (km).
 */
export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
}

// ─── Time Estimation ─────────────────────────────────────────────

const AVG_SPEED_KMPH = 25; // Average urban speed in Mumbai (km/h)
const TRAFFIC_MULTIPLIER = 1.4; // Extra time factor when traffic-aware

/**
 * Estimate travel time from distance (minutes).
 * @param distanceKm  Distance in kilometers
 * @param trafficAware  Whether to apply traffic penalty
 */
export function estimateTime(
  distanceKm: number,
  trafficAware = false
): number {
  const hours = distanceKm / AVG_SPEED_KMPH;
  const minutes = hours * 60;
  return trafficAware ? minutes * TRAFFIC_MULTIPLIER : minutes;
}

// ─── Build a RouteLeg ────────────────────────────────────────────

function buildLeg(
  from: DeliveryLocation,
  to: DeliveryLocation,
  trafficAware = false
): RouteLeg {
  const distance = haversineDistance(from.lat, from.lng, to.lat, to.lng);
  const duration = estimateTime(distance, trafficAware);
  return { from, to, distance, duration };
}

// ─── Build RouteResult from ordered locations ────────────────────

function buildRouteResult(
  orderedLocations: DeliveryLocation[],
  trafficAware = false
): RouteResult {
  const legs: RouteLeg[] = [];
  let totalDistance = 0;
  let totalTime = 0;

  for (let i = 0; i < orderedLocations.length - 1; i++) {
    const leg = buildLeg(orderedLocations[i], orderedLocations[i + 1], trafficAware);
    legs.push(leg);
    totalDistance += leg.distance;
    totalTime += leg.duration;
  }

  return {
    orderedLocations,
    totalDistance: Math.round(totalDistance * 10) / 10,
    totalTime: Math.round(totalTime * 10) / 10,
    legs,
  };
}

// ─── Distance Matrix (for nearest-neighbor lookup) ───────────────

function buildDistanceMatrix(locations: DeliveryLocation[]): number[][] {
  const n = locations.length;
  const matrix: number[][] = Array.from({ length: n }, () =>
    Array(n).fill(0)
  );

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const dist = haversineDistance(
        locations[i].lat,
        locations[i].lng,
        locations[j].lat,
        locations[j].lng
      );
      matrix[i][j] = dist;
      matrix[j][i] = dist;
    }
  }

  return matrix;
}

// ─── Nearest-Neighbor Greedy Optimization ────────────────────────

interface OptimizeOptions {
  trafficAware?: boolean;
}

/**
 * Nearest-neighbor greedy optimization.
 *
 * **Priority handling**: Priority locations are visited first
 * (in nearest-neighbor order among themselves), then remaining
 * locations are appended in nearest-neighbor order.
 *
 * This is O(n²) — efficient enough for up to ~200 stops.
 * To upgrade: replace this function body with 2-opt, OR-Tools, etc.
 */
export function optimizeRoute(
  locations: DeliveryLocation[],
  options: OptimizeOptions = {}
): RouteResult {
  if (locations.length <= 1) {
    return buildRouteResult(locations, options.trafficAware);
  }

  const { trafficAware = false } = options;

  // Separate priority and non-priority
  const priority = locations.filter((l) => l.isPriority);
  const nonPriority = locations.filter((l) => !l.isPriority);

  // Run nearest-neighbor on priority locations first, then non-priority
  const ordered: DeliveryLocation[] = [];
  const visited = new Set<string>();

  // Phase 1: Visit all priority locations via nearest-neighbor
  if (priority.length > 0) {
    const phaseLocations = [...priority];
    const distMatrix = buildDistanceMatrix(phaseLocations);
    let currentIdx = 0; // start from first priority location

    ordered.push(phaseLocations[currentIdx]);
    visited.add(phaseLocations[currentIdx].id);

    for (let step = 1; step < phaseLocations.length; step++) {
      let nearestIdx = -1;
      let nearestDist = Infinity;

      for (let j = 0; j < phaseLocations.length; j++) {
        if (!visited.has(phaseLocations[j].id) && distMatrix[currentIdx][j] < nearestDist) {
          nearestDist = distMatrix[currentIdx][j];
          nearestIdx = j;
        }
      }

      if (nearestIdx !== -1) {
        ordered.push(phaseLocations[nearestIdx]);
        visited.add(phaseLocations[nearestIdx].id);
        currentIdx = nearestIdx;
      }
    }
  }

  // Phase 2: Visit all non-priority locations via nearest-neighbor
  // Start from the last visited location (or first non-priority if no priorities)
  if (nonPriority.length > 0) {
    const allRemaining = [...nonPriority];
    const lastVisited = ordered.length > 0 ? ordered[ordered.length - 1] : null;

    // Build a combined list: [lastVisited context, ...remaining]
    // Find nearest to lastVisited as starting point
    if (lastVisited) {
      // Find nearest non-priority to the last priority stop
      let nearestIdx = 0;
      let nearestDist = Infinity;

      for (let j = 0; j < allRemaining.length; j++) {
        const d = haversineDistance(
          lastVisited.lat,
          lastVisited.lng,
          allRemaining[j].lat,
          allRemaining[j].lng
        );
        if (d < nearestDist) {
          nearestDist = d;
          nearestIdx = j;
        }
      }

      // Start phase 2 from this nearest point
      const reordered = [
        allRemaining[nearestIdx],
        ...allRemaining.filter((_, i) => i !== nearestIdx),
      ];
      const distMatrix = buildDistanceMatrix(reordered);
      let currentIdx = 0;
      const phase2Visited = new Set<number>([0]);

      ordered.push(reordered[0]);

      for (let step = 1; step < reordered.length; step++) {
        let nIdx = -1;
        let nDist = Infinity;

        for (let j = 0; j < reordered.length; j++) {
          if (!phase2Visited.has(j) && distMatrix[currentIdx][j] < nDist) {
            nDist = distMatrix[currentIdx][j];
            nIdx = j;
          }
        }

        if (nIdx !== -1) {
          ordered.push(reordered[nIdx]);
          phase2Visited.add(nIdx);
          currentIdx = nIdx;
        }
      }
    } else {
      // No priority locations — full nearest-neighbor from first location
      const distMatrix = buildDistanceMatrix(allRemaining);
      let currentIdx = 0;
      const phase2Visited = new Set<number>([0]);

      ordered.push(allRemaining[0]);

      for (let step = 1; step < allRemaining.length; step++) {
        let nIdx = -1;
        let nDist = Infinity;

        for (let j = 0; j < allRemaining.length; j++) {
          if (!phase2Visited.has(j) && distMatrix[currentIdx][j] < nDist) {
            nDist = distMatrix[currentIdx][j];
            nIdx = j;
          }
        }

        if (nIdx !== -1) {
          ordered.push(allRemaining[nIdx]);
          phase2Visited.add(nIdx);
          currentIdx = nIdx;
        }
      }
    }
  }

  return buildRouteResult(ordered, trafficAware);
}

// ─── Original (Unoptimized) Route ────────────────────────────────

/**
 * Calculate route in original (unoptimized) order.
 * Used as the baseline for comparison analytics.
 */
export function calculateOriginalRoute(
  locations: DeliveryLocation[],
  trafficAware = false
): RouteResult {
  return buildRouteResult(locations, trafficAware);
}

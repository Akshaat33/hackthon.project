// ── Route Optimization Hook ──

"use client";

import { useCallback } from "react";
import { toast } from "sonner";
import { useRouteStore } from "@/store/useRouteStore";
import {
  calculateOptimizedRoute,
  calculateUnoptimizedRoute,
} from "@/services/routeService";

/**
 * Hook that wraps route optimization logic.
 * Triggers optimization, updates the store, and shows toasts.
 */
export function useRouteOptimization() {
  const locations = useRouteStore((s) => s.locations);
  const trafficAware = useRouteStore((s) => s.trafficAware);
  const setRouteResult = useRouteStore((s) => s.setRouteResult);
  const setUnoptimizedResult = useRouteStore((s) => s.setUnoptimizedResult);
  const setIsOptimizing = useRouteStore((s) => s.setIsOptimizing);

  const optimize = useCallback(async () => {
    if (locations.length < 2) {
      toast.warning("Need at least 2 locations", {
        description: "Add more delivery stops before optimizing.",
      });
      return;
    }

    setIsOptimizing(true);

    try {
      const [optimized, original] = await Promise.all([
        calculateOptimizedRoute(locations, { trafficAware }),
        calculateUnoptimizedRoute(locations, { trafficAware }),
      ]);

      setRouteResult(optimized);
      setUnoptimizedResult(original);

      // Calculate savings for the toast
      const distSaved =
        original.totalDistance > 0
          ? Math.round(
              ((original.totalDistance - optimized.totalDistance) /
                original.totalDistance) *
                100
            )
          : 0;

      toast.success("Route optimized!", {
        description: `${optimized.totalDistance.toFixed(1)} km · ${Math.round(
          optimized.totalTime
        )} min — ${distSaved}% shorter than original.`,
      });
    } catch (error) {
      console.error("Optimization failed:", error);
      toast.error("Optimization failed", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setIsOptimizing(false);
    }
  }, [locations, trafficAware, setRouteResult, setUnoptimizedResult, setIsOptimizing]);

  return { optimize };
}

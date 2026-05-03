// ── Map View Component ──

"use client";

import { MapPin, Navigation, Locate } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useRouteStore } from "@/store/useRouteStore";

export function DemoMapView() {
  const locations = useRouteStore((s) => s.locations);
  const routeResult = useRouteStore((s) => s.routeResult);

  // Use route-ordered locations if available, otherwise raw locations
  const displayLocations = routeResult?.orderedLocations ?? locations;

  // Map location coords to % positions within the map area
  // Normalize lat/lng to fit within the container
  const getPosition = (lat: number, lng: number) => {
    if (displayLocations.length <= 1) return { x: "50%", y: "50%" };

    const lats = displayLocations.map((l) => l.lat);
    const lngs = displayLocations.map((l) => l.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const padX = 15; // % padding
    const padY = 15;
    const rangeX = 100 - padX * 2;
    const rangeY = 100 - padY * 2;

    const x =
      maxLng === minLng
        ? 50
        : padX + ((lng - minLng) / (maxLng - minLng)) * rangeX;
    const y =
      maxLat === minLat
        ? 50
        : padY + ((maxLat - lat) / (maxLat - minLat)) * rangeY; // Invert lat (N is up)

    return { x: `${x}%`, y: `${y}%` };
  };

  return (
    <div className="relative flex h-full w-full flex-col rounded-2xl border border-border overflow-hidden bg-card">
      {/* Map header bar */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5 bg-card/80 backdrop-blur-sm">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Navigation className="h-4 w-4 text-primary" />
          <span>Map View</span>
          {!routeResult && (
            <span className="ml-2 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-600 dark:text-amber-400 font-medium">
              {locations.length > 0 ? "Preview" : "Demo Mode"}
            </span>
          )}
          {routeResult && (
            <span className="ml-2 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              Optimized
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Locate className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Map area */}
      <div className="relative flex-1 bg-muted/30 bg-grid-pattern">
        {/* Faux roads */}
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <line x1="10%" y1="45%" x2="90%" y2="45%" stroke="currentColor" strokeOpacity="0.06" strokeWidth="3" />
          <line x1="50%" y1="10%" x2="50%" y2="90%" stroke="currentColor" strokeOpacity="0.06" strokeWidth="3" />
          <line x1="15%" y1="20%" x2="85%" y2="80%" stroke="currentColor" strokeOpacity="0.04" strokeWidth="2" />
          <line x1="85%" y1="20%" x2="15%" y2="80%" stroke="currentColor" strokeOpacity="0.04" strokeWidth="2" />
        </svg>

        {/* Route polyline connecting pins in order */}
        {displayLocations.length >= 2 && (
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <polyline
              fill="none"
              stroke={routeResult ? "oklch(0.7 0.15 265)" : "oklch(0.5 0.05 265)"}
              strokeWidth={routeResult ? "0.6" : "0.4"}
              strokeOpacity={routeResult ? "0.7" : "0.3"}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={routeResult ? "none" : "1.5 1"}
              points={displayLocations
                .map((loc) => {
                  const pos = getPosition(loc.lat, loc.lng);
                  return `${parseFloat(pos.x)} ${parseFloat(pos.y)}`;
                })
                .join(", ")}
            />
          </svg>
        )}

        {/* Map pins from store */}
        <AnimatePresence mode="popLayout">
          {displayLocations.map((loc, i) => {
            const pos = getPosition(loc.lat, loc.lng);
            return (
              <motion.div
                key={loc.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{
                  duration: 0.4,
                  delay: i * 0.05,
                  type: "spring",
                  stiffness: 200,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: pos.x, top: pos.y }}
              >
                <div className="relative group cursor-pointer">
                  <div className="absolute -inset-1 rounded-full bg-primary/20 animate-ping opacity-0 group-hover:opacity-75" />
                  <div
                    className={`relative flex h-8 w-8 items-center justify-center rounded-full shadow-lg text-xs font-bold ${
                      loc.isPriority
                        ? "bg-yellow-500 text-yellow-950 shadow-yellow-500/25"
                        : "bg-primary text-primary-foreground shadow-primary/25"
                    }`}
                  >
                    {i + 1}
                  </div>
                  {/* Pin tail */}
                  <div
                    className={`absolute left-1/2 -bottom-1 -translate-x-1/2 w-0 h-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent ${
                      loc.isPriority ? "border-t-yellow-500" : "border-t-primary"
                    }`}
                  />
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Empty state */}
        {displayLocations.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground/60">
                Add locations to see them on the map
              </p>
            </div>
          </div>
        )}

        {/* Bottom info label */}
        {displayLocations.length > 0 && (
          <div className="absolute bottom-4 left-4 right-4 flex justify-center">
            <div className="glass rounded-xl px-4 py-2 text-xs text-muted-foreground">
              <MapPin className="inline h-3 w-3 mr-1" />
              {displayLocations.length} delivery point{displayLocations.length !== 1 ? "s" : ""} loaded
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

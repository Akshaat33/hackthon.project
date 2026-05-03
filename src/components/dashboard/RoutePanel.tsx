// ── Route Panel Component ──

"use client";

import {
  Navigation,
  CircleDot,
  Flag,
  Clock,
  MapPin,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useRouteStore } from "@/store/useRouteStore";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};

const item = {
  hidden: { opacity: 0, x: -10 },
  show: { opacity: 1, x: 0, transition: { duration: 0.3 } },
};

export function RoutePanel() {
  const routeResult = useRouteStore((s) => s.routeResult);
  const locations = useRouteStore((s) => s.locations);

  // Build step data from routeResult legs, or show locations as placeholders
  const steps = routeResult
    ? routeResult.orderedLocations.map((loc, i) => {
        const leg = routeResult.legs[i - 1]; // leg leading TO this stop
        return {
          name: loc.name,
          distance: leg ? `${leg.distance.toFixed(1)} km` : "—",
          time: leg ? `${Math.round(leg.duration)} min` : "—",
          type:
            i === 0
              ? ("start" as const)
              : i === routeResult.orderedLocations.length - 1
              ? ("end" as const)
              : ("stop" as const),
        };
      })
    : locations.map((loc, i) => ({
        name: loc.name,
        distance: "—",
        time: "—",
        type:
          i === 0
            ? ("start" as const)
            : i === locations.length - 1
            ? ("end" as const)
            : ("stop" as const),
      }));

  const totalDistance = routeResult?.totalDistance ?? 0;
  const totalTime = routeResult?.totalTime ?? 0;

  return (
    <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <Navigation className="h-4 w-4 text-primary" />
            </div>
            <CardTitle className="text-base">
              {routeResult ? "Optimized Route" : "Route Preview"}
            </CardTitle>
          </div>
          <Badge variant="secondary" className="text-xs">
            {steps.length} stops
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {steps.length === 0 ? (
          <div className="py-8 text-center">
            <Navigation className="h-6 w-6 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              Add locations and optimize to see the route
            </p>
          </div>
        ) : (
          <>
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="relative space-y-0"
            >
              <AnimatePresence>
                {steps.map((step, index) => (
                  <motion.div key={`${step.name}-${index}`} variants={item}>
                    <div className="flex items-start gap-3 py-2">
                      {/* Timeline */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            step.type === "start"
                              ? "bg-emerald-500 text-white"
                              : step.type === "end"
                              ? "bg-red-500 text-white"
                              : "bg-primary/10 text-primary border border-primary/20"
                          }`}
                        >
                          {step.type === "start" ? (
                            <CircleDot className="h-3.5 w-3.5" />
                          ) : step.type === "end" ? (
                            <Flag className="h-3.5 w-3.5" />
                          ) : (
                            index
                          )}
                        </div>
                        {index < steps.length - 1 && (
                          <div className="w-px h-6 bg-border mt-1" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0 pb-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium truncate">{step.name}</p>
                          {step.type === "start" && (
                            <Badge className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-0 shrink-0">
                              START
                            </Badge>
                          )}
                          {step.type === "end" && (
                            <Badge className="text-[10px] bg-red-500/10 text-red-600 dark:text-red-400 border-0 shrink-0">
                              END
                            </Badge>
                          )}
                        </div>
                        {step.distance !== "—" && (
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="h-3 w-3" />
                              {step.distance}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {step.time}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>

            <Separator className="my-3" />

            {/* Summary */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total</span>
              <div className="flex items-center gap-4">
                <span className="font-semibold">
                  {routeResult ? `${totalDistance.toFixed(1)} km` : "— km"}
                </span>
                <span className="text-muted-foreground">·</span>
                <span className="font-semibold">
                  {routeResult ? `${Math.round(totalTime)} min` : "— min"}
                </span>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

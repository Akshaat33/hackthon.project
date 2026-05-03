// ── Analytics Cards Component ──

"use client";

import { TrendingDown, Fuel, Clock, Route } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useRouteStore } from "@/store/useRouteStore";
import { getFuelResult } from "@/utils/fuelCalculator";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 15, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: "easeOut" as const } },
};

export function AnalyticsCards() {
  const routeResult = useRouteStore((s) => s.routeResult);
  const unoptimizedResult = useRouteStore((s) => s.unoptimizedResult);
  const fuelConfig = useRouteStore((s) => s.fuelConfig);

  // Compute metrics from store using shared utility
  const distance = routeResult?.totalDistance ?? 0;
  const time = routeResult?.totalTime ?? 0;
  const optFuel = routeResult ? getFuelResult(distance, fuelConfig) : null;
  const liters = optFuel?.litersConsumed ?? 0;
  const cost = optFuel?.totalCost ?? 0;

  // Compute savings percentages vs unoptimized
  const origDist = unoptimizedResult?.totalDistance ?? 0;
  const origTime = unoptimizedResult?.totalTime ?? 0;
  const origFuel = unoptimizedResult ? getFuelResult(origDist, fuelConfig) : null;
  const origLiters = origFuel?.litersConsumed ?? 0;
  const distChange =
    origDist > 0 ? Math.round(((distance - origDist) / origDist) * 100) : 0;
  const timeChange =
    origTime > 0 ? Math.round(((time - origTime) / origTime) * 100) : 0;
  const fuelChange =
    origLiters > 0
      ? Math.round(((liters - origLiters) / origLiters) * 100)
      : 0;

  const hasRoute = !!routeResult;

  const metrics = [
    {
      icon: Route,
      label: "Total Distance",
      value: hasRoute ? distance.toFixed(1) : "—",
      unit: "km",
      change: hasRoute && origDist > 0 ? `${distChange}%` : "",
      color: "from-blue-500/15 to-indigo-500/15",
      iconColor: "text-blue-500",
    },
    {
      icon: Fuel,
      label: "Fuel Used",
      value: hasRoute ? liters.toFixed(1) : "—",
      unit: "L",
      change: hasRoute && origLiters > 0 ? `${fuelChange}%` : "",
      color: "from-emerald-500/15 to-green-500/15",
      iconColor: "text-emerald-500",
    },
    {
      icon: TrendingDown,
      label: "Fuel Cost",
      value: hasRoute ? `₹${Math.round(cost)}` : "—",
      unit: "",
      change: hasRoute && origLiters > 0 ? `${fuelChange}%` : "",
      color: "from-violet-500/15 to-purple-500/15",
      iconColor: "text-violet-500",
    },
    {
      icon: Clock,
      label: "Est. Time",
      value: hasRoute ? Math.round(time).toString() : "—",
      unit: "min",
      change: hasRoute && origTime > 0 ? `${timeChange}%` : "",
      color: "from-orange-500/15 to-amber-500/15",
      iconColor: "text-orange-500",
    },
  ];

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid gap-4 grid-cols-2 lg:grid-cols-4"
    >
      {metrics.map((metric) => (
        <motion.div key={metric.label} variants={item}>
          <Card className="group relative overflow-hidden border-border/60 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:border-primary/20 hover:shadow-md hover:shadow-primary/5">
            {/* Gradient accent */}
            <div
              className={`absolute inset-0 bg-gradient-to-br ${metric.color} opacity-0 transition-opacity group-hover:opacity-100`}
            />
            <CardHeader className="relative flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {metric.label}
              </CardTitle>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br ${metric.color}`}
              >
                <metric.icon className={`h-4 w-4 ${metric.iconColor}`} />
              </div>
            </CardHeader>
            <CardContent className="relative">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tracking-tight">
                  {metric.value}
                </span>
                {metric.unit && (
                  <span className="text-sm text-muted-foreground font-medium">
                    {metric.unit}
                  </span>
                )}
              </div>
              {metric.change ? (
                <Badge
                  variant="secondary"
                  className="mt-2 text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-0"
                >
                  <TrendingDown className="mr-0.5 h-3 w-3" />
                  {metric.change} optimized
                </Badge>
              ) : (
                <p className="mt-2 text-xs text-muted-foreground">
                  {hasRoute ? "No comparison" : "Awaiting optimization"}
                </p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}

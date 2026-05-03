// ── Smart Features Component ──

"use client";

import { Zap, Star, TrafficCone, RotateCcw, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useRouteStore } from "@/store/useRouteStore";
import { useRouteOptimization } from "@/hooks/useRouteOptimization";

export function SmartFeatures() {
  const locations = useRouteStore((s) => s.locations);
  const trafficAware = useRouteStore((s) => s.trafficAware);
  const setTrafficAware = useRouteStore((s) => s.setTrafficAware);
  const isOptimizing = useRouteStore((s) => s.isOptimizing);
  const routeResult = useRouteStore((s) => s.routeResult);
  const reset = useRouteStore((s) => s.reset);

  const { optimize } = useRouteOptimization();

  const hasPriority = locations.some((l) => l.isPriority);

  const handleReset = () => {
    reset();
    toast.info("Dashboard reset", {
      description: "All locations and results have been cleared.",
    });
  };

  const handleTrafficToggle = (checked: boolean) => {
    setTrafficAware(checked);
    toast.info(checked ? "Traffic mode enabled" : "Traffic mode disabled", {
      description: checked
        ? "Routes will include a 1.4× traffic delay factor."
        : "Routes use base travel time estimates.",
    });
  };

  return (
    <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <Zap className="h-4 w-4 text-primary" />
          </div>
          <CardTitle className="text-base">Smart Features</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Priority indicator */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Star className={`h-4 w-4 ${hasPriority ? "text-yellow-500 fill-yellow-500" : "text-yellow-500"}`} />
            <Label className="text-sm font-medium">
              Priority First
            </Label>
          </div>
          <span className="text-xs text-muted-foreground">
            {hasPriority
              ? `${locations.filter((l) => l.isPriority).length} priority`
              : "No priority set"}
          </span>
        </div>

        {/* Traffic toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <TrafficCone className="h-4 w-4 text-orange-500" />
            <Label htmlFor="traffic-toggle" className="text-sm font-medium cursor-pointer">
              Traffic Aware
            </Label>
          </div>
          <Switch
            id="traffic-toggle"
            checked={trafficAware}
            onCheckedChange={handleTrafficToggle}
          />
        </div>

        <Separator />

        {/* Action buttons */}
        <div className="flex gap-2">
          <Button
            className="flex-1 rounded-xl h-10 text-sm font-semibold glow-sm"
            disabled={locations.length < 2 || isOptimizing}
            onClick={optimize}
          >
            {isOptimizing ? (
              <>
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                Optimizing...
              </>
            ) : (
              <>
                <Zap className="mr-1.5 h-4 w-4" />
                Optimize Route
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 rounded-xl shrink-0"
            onClick={handleReset}
            disabled={isOptimizing}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>

        {locations.length < 2 && locations.length > 0 && (
          <p className="text-xs text-muted-foreground text-center">
            Add at least 2 locations to optimize
          </p>
        )}

        {locations.length === 0 && (
          <p className="text-xs text-muted-foreground text-center">
            Add locations to get started
          </p>
        )}

        {routeResult && (
          <p className="text-xs text-emerald-500 text-center font-medium">
            ✓ Route optimized — {routeResult.totalDistance.toFixed(1)} km,{" "}
            {Math.round(routeResult.totalTime)} min
          </p>
        )}
      </CardContent>
    </Card>
  );
}

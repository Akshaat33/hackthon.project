// ── Fuel Calculator Component ──

"use client";

import { useMemo } from "react";
import {
  Fuel,
  Gauge,
  DollarSign,
  TrendingDown,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useRouteStore } from "@/store/useRouteStore";
import { getFuelResult, calculateSavings } from "@/utils/fuelCalculator";

export function FuelCalculator() {
  const fuelConfig = useRouteStore((s) => s.fuelConfig);
  const setFuelConfig = useRouteStore((s) => s.setFuelConfig);
  const routeResult = useRouteStore((s) => s.routeResult);
  const unoptimizedResult = useRouteStore((s) => s.unoptimizedResult);

  // ── Validation ──
  const isMileageValid = fuelConfig.mileage > 0;
  const isPriceValid = fuelConfig.fuelPrice > 0;
  const isValid = isMileageValid && isPriceValid;

  // ── Compute fuel stats reactively ──
  const optimizedFuel = useMemo(
    () =>
      routeResult && isValid
        ? getFuelResult(routeResult.totalDistance, fuelConfig)
        : null,
    [routeResult, fuelConfig, isValid]
  );

  const originalFuel = useMemo(
    () =>
      unoptimizedResult && isValid
        ? getFuelResult(unoptimizedResult.totalDistance, fuelConfig)
        : null,
    [unoptimizedResult, fuelConfig, isValid]
  );

  // ── Savings ──
  const fuelSavings =
    optimizedFuel && originalFuel
      ? calculateSavings(optimizedFuel.totalCost, originalFuel.totalCost)
      : 0;

  const litersSaved =
    optimizedFuel && originalFuel
      ? Math.round((originalFuel.litersConsumed - optimizedFuel.litersConsumed) * 100) / 100
      : 0;

  const costSaved =
    optimizedFuel && originalFuel
      ? originalFuel.totalCost - optimizedFuel.totalCost
      : 0;

  // ── Per-km cost ──
  const perKmCost =
    optimizedFuel && routeResult && routeResult.totalDistance > 0
      ? Math.round((optimizedFuel.totalCost / routeResult.totalDistance) * 100) / 100
      : 0;

  // ── Input handlers with validation ──
  const handleMileageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    // Allow empty string while typing, store 0 so UI shows validation
    const num = raw === "" ? 0 : Number(raw);
    setFuelConfig({ mileage: Math.max(0, num) });
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const num = raw === "" ? 0 : Number(raw);
    setFuelConfig({ fuelPrice: Math.max(0, num) });
  };

  // Blur handler: enforce minimum of 1
  const handleMileageBlur = () => {
    if (fuelConfig.mileage < 1) setFuelConfig({ mileage: 1 });
  };

  const handlePriceBlur = () => {
    if (fuelConfig.fuelPrice < 1) setFuelConfig({ fuelPrice: 1 });
  };

  return (
    <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10">
            <Fuel className="h-4 w-4 text-emerald-500" />
          </div>
          <CardTitle className="text-base">Fuel Calculator</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Mileage input */}
        <div className="space-y-1.5">
          <Label
            htmlFor="mileage"
            className="text-xs text-muted-foreground flex items-center gap-1.5"
          >
            <Gauge className="h-3 w-3" />
            Vehicle Mileage (km/L)
          </Label>
          <div className="relative">
            <Input
              id="mileage"
              type="number"
              min={1}
              step={0.5}
              value={fuelConfig.mileage || ""}
              onChange={handleMileageChange}
              onBlur={handleMileageBlur}
              className={`h-9 rounded-xl bg-muted/50 text-sm pr-12 ${
                !isMileageValid ? "border-destructive/50 focus-visible:ring-destructive/30" : ""
              }`}
              placeholder="e.g. 15"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground/50">
              km/L
            </span>
          </div>
          {!isMileageValid && (
            <p className="text-[10px] text-destructive flex items-center gap-1">
              <AlertTriangle className="h-2.5 w-2.5" />
              Mileage must be greater than 0
            </p>
          )}
        </div>

        {/* Fuel price input */}
        <div className="space-y-1.5">
          <Label
            htmlFor="fuel-price"
            className="text-xs text-muted-foreground flex items-center gap-1.5"
          >
            <DollarSign className="h-3 w-3" />
            Fuel Price (₹/L)
          </Label>
          <div className="relative">
            <Input
              id="fuel-price"
              type="number"
              min={1}
              step={1}
              value={fuelConfig.fuelPrice || ""}
              onChange={handlePriceChange}
              onBlur={handlePriceBlur}
              className={`h-9 rounded-xl bg-muted/50 text-sm pr-10 ${
                !isPriceValid ? "border-destructive/50 focus-visible:ring-destructive/30" : ""
              }`}
              placeholder="e.g. 100"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground/50">
              ₹/L
            </span>
          </div>
          {!isPriceValid && (
            <p className="text-[10px] text-destructive flex items-center gap-1">
              <AlertTriangle className="h-2.5 w-2.5" />
              Price must be greater than 0
            </p>
          )}
        </div>

        <Separator />

        {/* Results */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-muted/40 p-3 text-center">
            <p className="text-xs text-muted-foreground mb-0.5">Fuel Used</p>
            <p className="text-lg font-bold">
              {optimizedFuel ? optimizedFuel.litersConsumed.toFixed(1) : "—"}{" "}
              <span className="text-xs font-normal text-muted-foreground">L</span>
            </p>
          </div>
          <div className="rounded-xl bg-muted/40 p-3 text-center">
            <p className="text-xs text-muted-foreground mb-0.5">Total Cost</p>
            <p className="text-lg font-bold">
              {optimizedFuel ? `₹${optimizedFuel.totalCost}` : "—"}{" "}
              {!optimizedFuel && (
                <span className="text-xs font-normal text-muted-foreground">₹</span>
              )}
            </p>
          </div>
        </div>

        {/* Savings & per-km cost (only after optimization) */}
        {optimizedFuel && originalFuel && fuelSavings > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-xl bg-emerald-500/5 border border-emerald-500/10 px-3 py-2">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  You save {fuelSavings}%
                </span>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {litersSaved.toFixed(1)} L · ₹{Math.round(costSaved)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
              <span>Cost per km</span>
              <Badge variant="secondary" className="text-[10px] border-0">
                ₹{perKmCost.toFixed(2)}/km
              </Badge>
            </div>
          </div>
        )}

        {/* No route message */}
        {!routeResult && (
          <p className="text-xs text-muted-foreground text-center">
            Optimize a route to see fuel estimates
          </p>
        )}
      </CardContent>
    </Card>
  );
}

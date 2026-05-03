// ── Analytics Charts Component ──
// Uses Recharts for professional bar + radial charts

"use client";

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
  Legend,
  RadialBarChart,
  RadialBar,
} from "recharts";
import { BarChart3, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useRouteStore } from "@/store/useRouteStore";
import { getFuelResult, calculateSavings } from "@/utils/fuelCalculator";

// ─── Custom tooltip ──────────────────────────────────────────────
interface TooltipPayloadEntry {
  color: string;
  name: string;
  value: number;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-xl">
      <p className="text-xs font-medium mb-1">{label}</p>
      {payload.map((entry: TooltipPayloadEntry, i: number) => (
        <p key={i} className="text-xs" style={{ color: entry.color }}>
          {entry.name}: <span className="font-semibold">{entry.value.toFixed(1)}</span>
        </p>
      ))}
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────
export function AnalyticsCharts() {
  const routeResult = useRouteStore((s) => s.routeResult);
  const unoptimizedResult = useRouteStore((s) => s.unoptimizedResult);
  const fuelConfig = useRouteStore((s) => s.fuelConfig);

  const hasData = !!routeResult && !!unoptimizedResult;

  // ── Derive all chart data from store ──
  const chartData = useMemo(() => {
    if (!hasData) return { bars: [], savings: [], overall: 0 };

    const optDist = routeResult.totalDistance;
    const origDist = unoptimizedResult.totalDistance;
    const optTime = routeResult.totalTime;
    const origTime = unoptimizedResult.totalTime;
    const optFuel = getFuelResult(optDist, fuelConfig);
    const origFuel = getFuelResult(origDist, fuelConfig);

    const distSavings = calculateSavings(optDist, origDist);
    const timeSavings = calculateSavings(optTime, origTime);
    const costSavings = calculateSavings(optFuel.totalCost, origFuel.totalCost);

    const bars = [
      { name: "Distance (km)", Original: origDist, Optimized: optDist },
      { name: "Time (min)", Original: origTime, Optimized: optTime },
      { name: "Fuel (L)", Original: origFuel.litersConsumed, Optimized: optFuel.litersConsumed },
      { name: "Cost (₹)", Original: origFuel.totalCost, Optimized: optFuel.totalCost },
    ];

    const savings = [
      { name: "Distance", value: distSavings, fill: "oklch(0.65 0.18 250)" },
      { name: "Time", value: timeSavings, fill: "oklch(0.65 0.18 155)" },
      { name: "Cost", value: costSavings, fill: "oklch(0.65 0.18 300)" },
    ];

    const overall = Math.round((distSavings + timeSavings + costSavings) / 3);

    return { bars, savings, overall };
  }, [hasData, routeResult, unoptimizedResult, fuelConfig]);

  return (
    <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <BarChart3 className="h-4 w-4 text-primary" />
            </div>
            <CardTitle className="text-base">Route Comparison</CardTitle>
          </div>
          {hasData && (
            <Badge
              variant="secondary"
              className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-0"
            >
              <TrendingDown className="mr-0.5 h-3 w-3" />
              {chartData.overall}% avg savings
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {!hasData ? (
          <div className="py-10 text-center">
            <BarChart3 className="h-8 w-8 text-muted-foreground/20 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              Optimize a route to see comparison data
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Load locations and click "Optimize Route"
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* ── Bar Chart: Original vs Optimized ── */}
            <div>
              <p className="text-xs text-muted-foreground mb-3 font-medium">
                Original vs Optimized
              </p>
              <ResponsiveContainer width="100%" height={200} minWidth={200}>
                <BarChart
                  data={chartData.bars}
                  margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
                  barCategoryGap="20%"
                  barGap={4}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="oklch(0.4 0 0 / 0.15)"
                  />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: "oklch(0.6 0 0)" }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: "oklch(0.5 0 0)" }}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "oklch(0.5 0 0 / 0.05)" }} />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                  />
                  <Bar
                    dataKey="Original"
                    fill="oklch(0.55 0.05 265 / 0.5)"
                    radius={[4, 4, 0, 0]}
                    animationDuration={800}
                    animationEasing="ease-out"
                  />
                  <Bar
                    dataKey="Optimized"
                    radius={[4, 4, 0, 0]}
                    animationDuration={800}
                    animationEasing="ease-out"
                    animationBegin={200}
                  >
                    {chartData.bars.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          [
                            "oklch(0.65 0.18 250)",
                            "oklch(0.65 0.18 155)",
                            "oklch(0.65 0.18 200)",
                            "oklch(0.65 0.18 300)",
                          ][index]
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <Separator />

            {/* ── Savings Radial Chart + Stats ── */}
            <div>
              <p className="text-xs text-muted-foreground mb-3 font-medium">
                Savings Breakdown
              </p>
              <div className="flex items-center gap-4">
                {/* Radial chart */}
                <div className="w-[120px] h-[120px] shrink-0">
                  <ResponsiveContainer width="100%" height="100%" minWidth={80}>
                    <RadialBarChart
                      cx="50%"
                      cy="50%"
                      innerRadius="30%"
                      outerRadius="100%"
                      barSize={8}
                      data={chartData.savings}
                      startAngle={180}
                      endAngle={-180}
                    >
                      <RadialBar
                        dataKey="value"
                        cornerRadius={4}
                        animationDuration={1000}
                        animationEasing="ease-out"
                      />
                    </RadialBarChart>
                  </ResponsiveContainer>
                </div>

                {/* Savings stats */}
                <div className="flex-1 space-y-2.5">
                  {chartData.savings.map((s) => (
                    <div key={s.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: s.fill }}
                        />
                        <span className="text-xs text-muted-foreground">{s.name}</span>
                      </div>
                      <span className="text-sm font-bold text-emerald-500">
                        -{s.value}%
                      </span>
                    </div>
                  ))}
                  <Separator className="my-1" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">Overall</span>
                    <Badge
                      variant="secondary"
                      className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-0 font-bold"
                    >
                      -{chartData.overall}% avg
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import { Sidebar } from "@/components/dashboard/Sidebar";
import { MobileHeader } from "@/components/dashboard/MobileHeader";
import { MapView } from "@/components/dashboard/MapView";
import { LocationInput } from "@/components/dashboard/LocationInput";
import { RoutePanel } from "@/components/dashboard/RoutePanel";
import { FuelCalculator } from "@/components/dashboard/FuelCalculator";
import { AnalyticsCards } from "@/components/dashboard/AnalyticsCards";
import { AnalyticsCharts } from "@/components/dashboard/AnalyticsCharts";
import { SmartFeatures } from "@/components/dashboard/SmartFeatures";

export default function DashboardPage() {
  return (
    <div className="flex h-screen overflow-hidden bg-background bg-dashboard">
      {/* Desktop sidebar */}
      <Sidebar className="hidden lg:flex" />

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header (only on small screens) */}
        <MobileHeader />

        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="mx-auto max-w-7xl p-4 md:p-6 space-y-4 md:space-y-6">
            {/* Page header */}
            <div className="flex flex-col gap-1">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">Dashboard</h1>
              <p className="text-xs md:text-sm text-muted-foreground">
                Optimize delivery routes and track analytics in real-time.
              </p>
            </div>

            {/* Analytics Cards */}
            <AnalyticsCards />

            {/* Map + Controls */}
            <div className="grid gap-4 md:gap-6 lg:grid-cols-5">
              {/* Map – takes ~60% on desktop */}
              <div className="lg:col-span-3 h-[320px] sm:h-[400px] md:h-[480px] lg:h-[520px]">
                <MapView />
              </div>

              {/* Controls – takes ~40% on desktop */}
              <div className="space-y-4 lg:col-span-2">
                <LocationInput />
                <SmartFeatures />
                <FuelCalculator />
              </div>
            </div>

            {/* Route Panel + Charts */}
            <div className="grid gap-4 md:gap-6 lg:grid-cols-2">
              <RoutePanel />
              <AnalyticsCharts />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

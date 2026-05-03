// ── Map View Wrapper ──
//
// Switches between GoogleMapView (real maps) and DemoMapView (placeholder)
// based on whether a Google Maps API key is available.

"use client";

import { useMemo } from "react";
import { LoadScript } from "@react-google-maps/api";
import { GoogleMapView } from "./GoogleMapView";
import { DemoMapView } from "./DemoMapView";

const LIBRARIES: ("places")[] = ["places"];

export function MapView() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const hasKey = !!apiKey && apiKey.length > 0;

  // Memoize to avoid re-creating on every render
  const content = useMemo(() => {
    if (!hasKey) {
      return <DemoMapView />;
    }

    return (
      <LoadScript
        googleMapsApiKey={apiKey!}
        libraries={LIBRARIES}
        loadingElement={
          <div className="flex h-full w-full items-center justify-center rounded-2xl border border-border bg-card">
            <div className="text-center">
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <p className="text-sm text-muted-foreground">Loading Google Maps...</p>
            </div>
          </div>
        }
      >
        <GoogleMapView />
      </LoadScript>
    );
  }, [hasKey, apiKey]);

  return <div className="h-full w-full">{content}</div>;
}

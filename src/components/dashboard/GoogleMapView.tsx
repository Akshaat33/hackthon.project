// ── Google Map View Component ──

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  GoogleMap,
  Marker,
  Polyline,
  InfoWindow,
} from "@react-google-maps/api";
import { Navigation, Locate } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouteStore } from "@/store/useRouteStore";
import { MAP_DEFAULT_CENTER, MAP_DEFAULT_ZOOM } from "@/lib/constants";
import type { DeliveryLocation } from "@/types";

// ─── Map Styles (dark theme) ─────────────────────────────────────
const DARK_MAP_STYLES: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#1a1a2e" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1a1a2e" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8a8a9a" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#2a2a4a" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#6a6a8a" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#3a3a5e" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0e1a2e" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#4a5a7a" }] },
  { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "simplified" }] },
];

// ─── Map container style ─────────────────────────────────────────
const containerStyle = {
  width: "100%",
  height: "100%",
};

// ─── Marker label style ──────────────────────────────────────────
function markerLabel(index: number, isPriority: boolean): google.maps.MarkerLabel {
  return {
    text: String(index + 1),
    color: isPriority ? "#1a1a00" : "#ffffff",
    fontWeight: "bold",
    fontSize: "12px",
  };
}

// ─── Component ───────────────────────────────────────────────────
export function GoogleMapView() {
  const locations = useRouteStore((s) => s.locations);
  const routeResult = useRouteStore((s) => s.routeResult);

  const displayLocations = routeResult?.orderedLocations ?? locations;
  const mapRef = useRef<google.maps.Map | null>(null);
  const [selectedPin, setSelectedPin] = useState<DeliveryLocation | null>(null);

  // ── Map options ──
  const mapOptions = useMemo<google.maps.MapOptions>(
    () => ({
      disableDefaultUI: true,
      zoomControl: true,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      styles: DARK_MAP_STYLES,
      minZoom: 8,
      maxZoom: 18,
    }),
    []
  );

  // ── Fit bounds to all markers ──
  const fitBounds = useCallback(() => {
    if (!mapRef.current || displayLocations.length === 0) return;

    if (displayLocations.length === 1) {
      mapRef.current.setCenter({
        lat: displayLocations[0].lat,
        lng: displayLocations[0].lng,
      });
      mapRef.current.setZoom(15);
      return;
    }

    const bounds = new google.maps.LatLngBounds();
    displayLocations.forEach((loc) => bounds.extend({ lat: loc.lat, lng: loc.lng }));
    mapRef.current.fitBounds(bounds, { top: 60, right: 40, bottom: 60, left: 40 });
  }, [displayLocations]);

  // Refit when locations change
  useEffect(() => {
    fitBounds();
  }, [fitBounds]);

  const onLoad = useCallback(
    (map: google.maps.Map) => {
      mapRef.current = map;
      fitBounds();
    },
    [fitBounds]
  );

  const onUnmount = useCallback(() => {
    mapRef.current = null;
  }, []);

  // ── Polyline path (optimized order) ──
  const polylinePath = useMemo(
    () => displayLocations.map((loc) => ({ lat: loc.lat, lng: loc.lng })),
    [displayLocations]
  );

  const polylineOptions = useMemo<google.maps.PolylineOptions>(
    () => ({
      strokeColor: routeResult ? "#4f8cff" : "#888888",
      strokeOpacity: routeResult ? 0.9 : 0.4,
      strokeWeight: routeResult ? 4 : 2,
      geodesic: true,
      ...(routeResult
        ? {}
        : { strokeOpacity: 0, icons: [{ icon: { path: "M 0,-1 0,1", strokeOpacity: 0.4, strokeWeight: 2, scale: 3 }, offset: "0", repeat: "12px" }] }),
    }),
    [routeResult]
  );

  // ── Marker icon creator ──
  const createMarkerIcon = useCallback(
    (isPriority: boolean): google.maps.Symbol => ({
      path: google.maps.SymbolPath.CIRCLE,
      scale: 14,
      fillColor: isPriority ? "#eab308" : "#4f8cff",
      fillOpacity: 1,
      strokeColor: isPriority ? "#ca8a04" : "#2563eb",
      strokeWeight: 2,
    }),
    []
  );

  return (
    <div className="relative flex h-full w-full flex-col rounded-2xl border border-border overflow-hidden bg-card">
      {/* Map header bar */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5 bg-card/80 backdrop-blur-sm z-10">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Navigation className="h-4 w-4 text-primary" />
          <span>Map View</span>
          {!routeResult && (
            <span className="ml-2 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-600 dark:text-amber-400 font-medium">
              {locations.length > 0 ? "Preview" : "Add Locations"}
            </span>
          )}
          {routeResult && (
            <span className="ml-2 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              Optimized
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={fitBounds}
          >
            <Locate className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Google Map */}
      <div className="relative flex-1">
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={MAP_DEFAULT_CENTER}
          zoom={MAP_DEFAULT_ZOOM}
          options={mapOptions}
          onLoad={onLoad}
          onUnmount={onUnmount}
        >
          {/* Route polyline */}
          {displayLocations.length >= 2 && (
            <Polyline path={polylinePath} options={polylineOptions} />
          )}

          {/* Markers */}
          {displayLocations.map((loc, i) => (
            <Marker
              key={loc.id}
              position={{ lat: loc.lat, lng: loc.lng }}
              label={markerLabel(i, loc.isPriority)}
              icon={createMarkerIcon(loc.isPriority)}
              title={loc.name}
              animation={google.maps.Animation.DROP}
              onClick={() => setSelectedPin(loc)}
            />
          ))}

          {/* InfoWindow */}
          {selectedPin && (
            <InfoWindow
              position={{ lat: selectedPin.lat, lng: selectedPin.lng }}
              onCloseClick={() => setSelectedPin(null)}
            >
              <div className="p-1 min-w-[120px]">
                <p className="font-semibold text-sm text-gray-900">{selectedPin.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{selectedPin.address}</p>
                {selectedPin.isPriority && (
                  <span className="inline-block mt-1 text-[10px] bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded font-medium">
                    ⭐ Priority
                  </span>
                )}
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </div>
    </div>
  );
}

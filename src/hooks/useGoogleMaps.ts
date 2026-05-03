// ── Google Maps Loading Hook ──

"use client";

import { useState, useEffect, useCallback } from "react";

const GOOGLE_MAPS_SCRIPT_ID = "google-maps-script";

/**
 * Hook to manage Google Maps script loading state.
 * Loads the script on mount if an API key is available.
 * Returns whether the Maps API is loaded and ready.
 */
export function useGoogleMaps() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    // No key — demo mode
    if (!apiKey) {
      setIsLoaded(false);
      setError("Google Maps API key not configured – running in demo mode");
      return;
    }

    // Already loaded (e.g. from a previous mount)
    if (typeof window !== "undefined" && window.google?.maps?.places) {
      setIsLoaded(true);
      return;
    }

    // Already injected script tag but still loading
    if (document.getElementById(GOOGLE_MAPS_SCRIPT_ID)) {
      const check = setInterval(() => {
        if (window.google?.maps?.places) {
          setIsLoaded(true);
          clearInterval(check);
        }
      }, 100);
      return () => clearInterval(check);
    }

    // Inject the script
    const script = document.createElement("script");
    script.id = GOOGLE_MAPS_SCRIPT_ID;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      setIsLoaded(true);
    };

    script.onerror = () => {
      setError("Failed to load Google Maps – running in demo mode");
      setIsLoaded(false);
    };

    document.head.appendChild(script);

    return () => {
      // Don't remove script on unmount — other components may need it
    };
  }, []);

  return { isLoaded, error };
}

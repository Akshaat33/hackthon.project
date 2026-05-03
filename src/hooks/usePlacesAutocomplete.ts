// ── Places Autocomplete Hook ──

"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useGoogleMaps } from "./useGoogleMaps";

export interface PlacePrediction {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

export interface PlaceDetails {
  name: string;
  address: string;
  lat: number;
  lng: number;
}

/**
 * Hook for Google Places Autocomplete with fallback to demo mode.
 *
 * When Google Maps is available, uses the Autocomplete Service.
 * When not available, returns empty predictions (caller should
 * handle the manual input flow).
 */
export function usePlacesAutocomplete() {
  const { isLoaded } = useGoogleMaps();
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const autocompleteServiceRef = useRef<google.maps.places.AutocompleteService | null>(null);
  const placesServiceRef = useRef<google.maps.places.PlacesService | null>(null);
  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);

  // Initialize Google services
  useEffect(() => {
    if (!isLoaded || typeof window === "undefined" || !window.google?.maps?.places) return;

    autocompleteServiceRef.current = new google.maps.places.AutocompleteService();

    // PlacesService needs a DOM element (hidden div)
    const dummyDiv = document.createElement("div");
    placesServiceRef.current = new google.maps.places.PlacesService(dummyDiv);

    // Create a session token to batch autocomplete + details into one billing session
    sessionTokenRef.current = new google.maps.places.AutocompleteSessionToken();
  }, [isLoaded]);

  /**
   * Search for place predictions.
   */
  const search = useCallback(
    (query: string) => {
      if (!query.trim()) {
        setPredictions([]);
        return;
      }

      if (!autocompleteServiceRef.current) {
        // Google not available — no predictions
        setPredictions([]);
        return;
      }

      setIsSearching(true);

      autocompleteServiceRef.current.getPlacePredictions(
        {
          input: query,
          componentRestrictions: { country: "in" }, // Restrict to India for this demo
          sessionToken: sessionTokenRef.current!,
        },
        (results, status) => {
          setIsSearching(false);

          if (
            status === google.maps.places.PlacesServiceStatus.OK &&
            results
          ) {
            setPredictions(
              results.map((r) => ({
                placeId: r.place_id,
                description: r.description,
                mainText: r.structured_formatting.main_text,
                secondaryText: r.structured_formatting.secondary_text,
              }))
            );
          } else {
            setPredictions([]);
          }
        }
      );
    },
    [isLoaded]
  );

  /**
   * Get full place details (lat/lng) from a placeId.
   */
  const getPlaceDetails = useCallback(
    (placeId: string): Promise<PlaceDetails | null> => {
      return new Promise((resolve) => {
        if (!placesServiceRef.current) {
          resolve(null);
          return;
        }

        placesServiceRef.current.getDetails(
          {
            placeId,
            fields: ["name", "formatted_address", "geometry"],
            sessionToken: sessionTokenRef.current!,
          },
          (place, status) => {
            // Refresh session token after getDetails
            sessionTokenRef.current =
              new google.maps.places.AutocompleteSessionToken();

            if (
              status === google.maps.places.PlacesServiceStatus.OK &&
              place?.geometry?.location
            ) {
              resolve({
                name: place.name ?? "",
                address: place.formatted_address ?? "",
                lat: place.geometry.location.lat(),
                lng: place.geometry.location.lng(),
              });
            } else {
              resolve(null);
            }
          }
        );
      });
    },
    [isLoaded]
  );

  const clearPredictions = useCallback(() => setPredictions([]), []);

  return {
    /** Whether Google Places API is available */
    isAvailable: isLoaded,
    predictions,
    isSearching,
    search,
    getPlaceDetails,
    clearPredictions,
  };
}

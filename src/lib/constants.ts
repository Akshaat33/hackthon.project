// ── App Constants & Demo Data ──

import type { DeliveryLocation } from "@/types";

export const APP_NAME = "SmartRoute AI";
export const APP_DESCRIPTION =
  "AI-powered delivery route optimization system";

/**
 * Demo delivery locations (Mumbai).
 */
export const DEMO_LOCATIONS: DeliveryLocation[] = [
  {
    id: "loc-1",
    name: "Andheri Station",
    address: "Andheri Railway Station, Mumbai",
    lat: 19.1197,
    lng: 72.8464,
    isPriority: false,
  },
  {
    id: "loc-2",
    name: "Bandra Kurla Complex",
    address: "BKC, Bandra East, Mumbai",
    lat: 19.0596,
    lng: 72.8656,
    isPriority: true,
  },
  {
    id: "loc-3",
    name: "Powai Lake",
    address: "Powai, Mumbai",
    lat: 19.1274,
    lng: 72.9066,
    isPriority: false,
  },
  {
    id: "loc-4",
    name: "Juhu Beach",
    address: "Juhu, Mumbai",
    lat: 19.0988,
    lng: 72.8268,
    isPriority: false,
  },
  {
    id: "loc-5",
    name: "Dadar Station",
    address: "Dadar, Mumbai",
    lat: 19.0185,
    lng: 72.8425,
    isPriority: false,
  },
  {
    id: "loc-6",
    name: "Lower Parel",
    address: "Lower Parel, Mumbai",
    lat: 18.9935,
    lng: 72.8311,
    isPriority: false,
  },
  {
    id: "loc-7",
    name: "Worli Sea Face",
    address: "Worli, Mumbai",
    lat: 19.0176,
    lng: 72.8152,
    isPriority: false,
  },
];

/**
 * Default fuel configuration
 */
export const DEFAULT_FUEL_CONFIG = {
  mileage: 15, // km/l
  fuelPrice: 100, // ₹/l
};

/**
 * Map default center (Mumbai)
 */
export const MAP_DEFAULT_CENTER = {
  lat: 19.076,
  lng: 72.8777,
};

export const MAP_DEFAULT_ZOOM = 12;

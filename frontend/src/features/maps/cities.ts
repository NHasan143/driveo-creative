import type { LatLng } from "./route";

/** Where the map opens before there is a route: each operating city's centre. */
export const CITY_CENTRES: Record<string, LatLng> = {
  london: { lat: 51.5074, lng: -0.1278 },
  paris: { lat: 48.8566, lng: 2.3522 },
  bulgaria: { lat: 42.6977, lng: 23.3219 },
  dubai: { lat: 25.2048, lng: 55.2708 },
};

/** Country codes, so address suggestions favour the booking's country. */
export const CITY_REGIONS: Record<string, string> = {
  london: "gb",
  paris: "fr",
  bulgaria: "bg",
  dubai: "ae",
};

export const DEFAULT_CENTRE = CITY_CENTRES.london;

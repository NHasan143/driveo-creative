import { env } from "@/config/env";
import { apiRequest, ApiError } from "@/lib/api/http-client";

export interface LatLng {
  lat: number;
  lng: number;
}

/** A journey's route (backend/bookings/routing.py). Hourly hire has only the pickup point. */
export interface RouteDto {
  origin: LatLng;
  destination: LatLng | null;
  distance_meters: number | null;
  duration_seconds: number | null;
  /** Google's encoded polyline of the road; empty without a destination. */
  polyline: string;
}

export interface RouteQuery {
  origin: string;
  destination?: string;
  city?: string;
  locale?: string;
}

export type RouteProblem = "notFound" | "unavailable";

/** POST /v1/routes/ → the route to draw. Throws ApiError (404 no road, 503 maps off). */
export function fetchRoute(query: RouteQuery, signal?: AbortSignal) {
  if (env.apiMock) return Promise.reject(new ApiError("Routes need the Driveo API", 503));
  return apiRequest<RouteDto>("/v1/routes/", {
    method: "POST",
    body: {
      origin: query.origin,
      destination: query.destination ?? "",
      city: query.city ?? "",
      locale: query.locale ?? "en",
    },
    signal,
    timeoutMs: 12_000,
  });
}

export function routeProblem(error: unknown): RouteProblem {
  return error instanceof ApiError && error.status === 404 ? "notFound" : "unavailable";
}

/** Decodes Google's encoded polyline format into points. */
export function decodePolyline(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;
  while (index < encoded.length) {
    for (const axis of ["lat", "lng"] as const) {
      let result = 0;
      let shift = 0;
      let byte: number;
      do {
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20 && index < encoded.length);
      const delta = result & 1 ? ~(result >> 1) : result >> 1;
      if (axis === "lat") lat += delta;
      else lng += delta;
    }
    points.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return points;
}

/** Miles in London (as the UK reads them), kilometres everywhere else. */
export function formatDistance(meters: number, locale: string, city?: string) {
  const miles = city === "london";
  const value = miles ? meters / 1609.344 : meters / 1000;
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: miles ? "mile" : "kilometer",
    unitDisplay: "short",
    maximumFractionDigits: value < 10 ? 1 : 0,
  }).format(value);
}

export function formatDuration(seconds: number, locale: string) {
  const totalMinutes = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const unit = (value: number, name: "hour" | "minute") =>
    new Intl.NumberFormat(locale, { style: "unit", unit: name, unitDisplay: "short" }).format(value);
  if (!hours) return unit(minutes, "minute");
  return minutes ? `${unit(hours, "hour")} ${unit(minutes, "minute")}` : unit(hours, "hour");
}

/** Opens the same journey in Google Maps (no key needed). */
export function googleMapsLink(origin: string, destination?: string) {
  if (!destination) {
    return `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: origin })}`;
  }
  return `https://www.google.com/maps/dir/?${new URLSearchParams({ api: "1", origin, destination })}`;
}

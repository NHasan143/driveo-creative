"use client";

import { env } from "@/config/env";

/**
 * Loads the Google Maps JavaScript API once per page, in the visitor's language.
 * Libraries are then imported on demand with `google.maps.importLibrary`.
 */
let loading: Promise<typeof google.maps> | null = null;

const CALLBACK = "__driveoGoogleMapsReady";

export function hasGoogleMaps() {
  return Boolean(env.googleMapsApiKey);
}

export function loadGoogleMaps(language: string): Promise<typeof google.maps> {
  if (!hasGoogleMaps()) return Promise.reject(new Error("NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not set"));
  if (typeof window !== "undefined" && typeof window.google?.maps?.importLibrary === "function") return Promise.resolve(window.google.maps);
  if (loading) return loading;

  loading = new Promise<typeof google.maps>((resolve, reject) => {
    const params = new URLSearchParams({
      key: env.googleMapsApiKey,
      v: "weekly",
      loading: "async",
      language,
      callback: CALLBACK,
    });
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?${params}`;
    script.async = true;
    (window as unknown as Record<string, () => void>)[CALLBACK] = () => resolve(window.google.maps);
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error("Google Maps could not be loaded"));
    };
    document.head.append(script);
  });
  return loading;
}

"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { env } from "@/config/env";
import { cn } from "@/lib/cn";
import { CITY_CENTRES, DEFAULT_CENTRE } from "./cities";
import { hasGoogleMaps, loadGoogleMaps } from "./google-maps";
import {
  decodePolyline,
  formatDistance,
  formatDuration,
  googleMapsLink,
  type RouteDto,
  type RouteProblem,
} from "./route";
import styles from "./route-map.module.css";

/** Words the map shows; each site language has them under `routeMap` in its dictionary. */
export interface RouteMapLabels {
  title: string;
  distance: string;
  duration: string;
  pickup: string;
  dropoff: string;
  loading: string;
  empty: string;
  emptyHourly: string;
  notFound: string;
  unavailable: string;
  openInMaps: string;
  estimate: string;
}

interface RouteMapProps {
  route: RouteDto | null;
  labels: RouteMapLabels;
  locale: string;
  city?: string;
  /** The addresses as typed, for "Open in Google Maps". */
  origin?: string;
  destination?: string;
  loading?: boolean;
  problem?: RouteProblem | null;
  /** Hourly hire: only a pickup point, so the empty state says so. */
  hourly?: boolean;
  /** Canvas height, e.g. "18rem". */
  height?: string;
  className?: string;
}

type MapState = "loading" | "ready" | "failed";

/**
 * A medium-size map with the road between pickup and drop-off, its distance and
 * driving time. Without a browser key (or if Google can't load) the distance and
 * time are still shown, with a link to the route in Google Maps.
 */
export function RouteMap({
  route,
  labels,
  locale,
  city,
  origin,
  destination,
  loading = false,
  problem = null,
  hourly = false,
  height,
  className,
}: RouteMapProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const overlaysRef = useRef<{ setMap: (map: google.maps.Map | null) => void }[]>([]);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const [mapState, setMapState] = useState<MapState>(hasGoogleMaps() ? "loading" : "failed");
  const centre = (city && CITY_CENTRES[city]) || DEFAULT_CENTRE;

  // Create the map once.
  useEffect(() => {
    if (!hasGoogleMaps() || !canvasRef.current) return;
    let cancelled = false;
    loadGoogleMaps(locale)
      .then(async (maps) => {
        const { Map } = await maps.importLibrary("maps");
        await maps.importLibrary("marker");
        if (cancelled || !canvasRef.current) return;
        mapRef.current = new Map(canvasRef.current, {
          center: centre,
          zoom: 11,
          mapId: env.googleMapsMapId,
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: "cooperative",
          clickableIcons: false,
        });
        setMapState("ready");
      })
      .catch(() => !cancelled && setMapState("failed"));
    return () => {
      cancelled = true;
    };
    // The map is created once; later changes move it below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Draw the route (or recentre on the city) whenever it changes.
  useEffect(() => {
    const map = mapRef.current;
    if (mapState !== "ready" || !map) return;

    overlaysRef.current.forEach((overlay) => overlay.setMap(null));
    markersRef.current.forEach((marker) => (marker.map = null));
    overlaysRef.current = [];
    markersRef.current = [];

    if (!route) {
      map.panTo(centre);
      map.setZoom(11);
      return;
    }

    const pin = (text: string, end: boolean, position: google.maps.LatLngLiteral, title: string) => {
      const element = document.createElement("div");
      element.className = cn(styles.pin, end ? styles.pinEnd : styles.pinStart);
      element.textContent = text;
      const marker = new google.maps.marker.AdvancedMarkerElement({ map, position, content: element, title });
      markersRef.current.push(marker);
    };

    const path = route.polyline ? decodePolyline(route.polyline) : [];
    if (path.length > 1) {
      // A dark casing under a gold line reads on any map tile.
      for (const [color, weight, zIndex] of [
        ["#191612", 7, 1],
        ["#f5a800", 4, 2],
      ] as const) {
        const line = new google.maps.Polyline({
          map,
          path,
          strokeColor: color,
          strokeOpacity: 1,
          strokeWeight: weight,
          zIndex,
          clickable: false,
        });
        overlaysRef.current.push(line);
      }
    }

    pin("A", false, route.origin, labels.pickup);
    if (route.destination) pin("B", true, route.destination, labels.dropoff);

    if (route.destination || path.length > 1) {
      const bounds = new google.maps.LatLngBounds();
      [route.origin, ...(route.destination ? [route.destination] : []), ...path].forEach((point) => bounds.extend(point));
      map.fitBounds(bounds, 48);
    } else {
      map.panTo(route.origin);
      map.setZoom(14);
    }
  }, [route, mapState, centre, labels.pickup, labels.dropoff]);

  const showMap = mapState !== "failed";
  const overlayText =
    loading && !route
      ? labels.loading
      : problem === "notFound"
        ? labels.notFound
        : problem === "unavailable" && !route
          ? labels.unavailable
          : !route
            ? hourly
              ? labels.emptyHourly
              : labels.empty
            : null;
  const link = origin?.trim() ? googleMapsLink(origin.trim(), destination?.trim() || undefined) : null;

  return (
    <section
      className={cn(styles.root, className)}
      aria-label={labels.title}
      aria-busy={loading}
      style={height ? ({ "--route-map-height": height } as CSSProperties) : undefined}
    >
      {showMap && (
        <div className={styles.canvasWrap}>
          <div ref={canvasRef} className={styles.canvas} />
          {(overlayText || mapState === "loading") && (
            <p className={cn(styles.overlay, route ? null : styles.overlayStrong)} role="status">
              {mapState === "loading" ? labels.loading : overlayText}
            </p>
          )}
          {loading && route && <span className={styles.loadingBadge}>{labels.loading}</span>}
        </div>
      )}

      {(route?.distance_meters != null || link || !showMap) && (
        <div className={styles.facts}>
          {route?.distance_meters != null && (
            <span className={styles.fact}>
              <span className={styles.factLabel}>{labels.distance}</span>
              <span className={styles.factValue}>{formatDistance(route.distance_meters, locale, city)}</span>
            </span>
          )}
          {route?.duration_seconds != null && route.distance_meters != null && (
            <span className={styles.fact}>
              <span className={styles.factLabel}>{labels.duration}</span>
              <span className={styles.factValue}>{formatDuration(route.duration_seconds, locale)}</span>
            </span>
          )}
          {!showMap && !route && overlayText && <span className={styles.factLabel}>{overlayText}</span>}
          {link && (
            <a className={styles.link} href={link} target="_blank" rel="noopener noreferrer">
              {labels.openInMaps}
            </a>
          )}
          {route?.distance_meters != null && <p className={styles.note}>{labels.estimate}</p>}
        </div>
      )}
    </section>
  );
}

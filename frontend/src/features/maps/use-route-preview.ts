"use client";

import { useEffect, useState } from "react";
import { fetchRoute, routeProblem, type RouteDto, type RouteProblem, type RouteQuery } from "./route";

export type RoutePreview =
  | { status: "idle"; route: null }
  | { status: "loading"; route: RouteDto | null }
  | { status: "ready"; route: RouteDto }
  | { status: "error"; route: null; problem: RouteProblem };

const DEBOUNCE_MS = 700;
const MIN_LENGTH = 3;

/**
 * The route for the addresses being typed, asked for once typing pauses. The previous
 * route stays on the map while the next one loads, so the map doesn't flash.
 */
export function useRoutePreview({ origin, destination, city, locale }: RouteQuery): RoutePreview {
  const [preview, setPreview] = useState<RoutePreview>({ status: "idle", route: null });
  const from = origin.trim();
  const to = (destination ?? "").trim();
  // Hourly hire has no destination: the map then shows the pickup point alone.
  const wantsDestination = destination !== undefined;
  const ready = from.length >= MIN_LENGTH && (!wantsDestination || to.length >= MIN_LENGTH);

  useEffect(() => {
    if (!ready) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPreview({ status: "idle", route: null });
      return;
    }
    setPreview((current) => ({ status: "loading", route: current.route }));
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetchRoute({ origin: from, destination: wantsDestination ? to : "", city, locale }, controller.signal)
        .then((route) => setPreview({ status: "ready", route }))
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          setPreview({ status: "error", route: null, problem: routeProblem(error) });
        });
    }, DEBOUNCE_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [ready, from, to, wantsDestination, city, locale]);

  return preview;
}

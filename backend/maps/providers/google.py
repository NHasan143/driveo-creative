"""Google Maps Platform: Routes API (driving routes) and Geocoding API (places).

Calls go out from the server with GOOGLE_MAPS_SERVER_KEY, so the key never
reaches a browser. Restrict that key to these two APIs and the server's IP.
"""

import json
import logging
import urllib.error
import urllib.parse
import urllib.request

from django.conf import settings

from ..types import MapsUnavailable, Point, Route
from .base import MapsProvider

logger = logging.getLogger(__name__)

ROUTES_URL = "https://routes.googleapis.com/directions/v2:computeRoutes"
GEOCODE_URL = "https://maps.googleapis.com/maps/api/geocode/json"
ROUTES_FIELD_MASK = (
    "routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline,"
    "routes.legs.startLocation,routes.legs.endLocation"
)
TIMEOUT_SECONDS = 8


class GoogleMapsProvider(MapsProvider):
    name = "google"

    @property
    def key(self):
        return settings.GOOGLE_MAPS_SERVER_KEY

    def is_configured(self):
        return bool(self.key)

    def route(self, origin, destination, *, region="", language="en"):
        body = {
            "origin": {"address": origin},
            "destination": {"address": destination},
            "travelMode": "DRIVE",
            # Basic routing: cheaper, and a fixed price doesn't depend on traffic.
            "routingPreference": "TRAFFIC_UNAWARE",
            "languageCode": language,
            "units": "METRIC",
        }
        if region:
            body["regionCode"] = region
        request = urllib.request.Request(
            ROUTES_URL,
            data=json.dumps(body).encode(),
            headers={
                "Content-Type": "application/json",
                "X-Goog-Api-Key": self.key,
                "X-Goog-FieldMask": ROUTES_FIELD_MASK,
            },
            method="POST",
        )
        routes = (self._read(request) or {}).get("routes") or []
        if not routes:
            return None
        best = routes[0]
        legs = best.get("legs") or [{}]
        start, end = _point(legs[0].get("startLocation")), _point(legs[-1].get("endLocation"))
        if start is None or end is None:
            return None
        duration = str(best.get("duration") or "0s").rstrip("s")  # e.g. "1234s"
        return Route(
            origin=start,
            destination=end,
            distance_meters=int(best.get("distanceMeters") or 0),
            duration_seconds=int(float(duration or 0)),
            polyline=(best.get("polyline") or {}).get("encodedPolyline", ""),
        )

    def geocode(self, address, *, region="", language="en"):
        params = {"address": address, "key": self.key, "language": language}
        if region:
            params["region"] = region
        data = self._read(urllib.request.Request(f"{GEOCODE_URL}?{urllib.parse.urlencode(params)}")) or {}
        status = data.get("status")
        if status == "ZERO_RESULTS":
            return None
        if status != "OK":
            raise MapsUnavailable(f"Geocoding answered {status}: {data.get('error_message', '')}")
        location = data["results"][0]["geometry"]["location"]
        return Point(lat=location["lat"], lng=location["lng"])

    @staticmethod
    def _read(request):
        try:
            with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            detail = error.read()[:500].decode(errors="replace")
            # 400/404 are about the addresses themselves: "no route", not an outage.
            if error.code in (400, 404):
                logger.info("Google Maps rejected a request: %s %s", error.code, detail)
                return None
            raise MapsUnavailable(f"Google Maps answered {error.code}: {detail}") from error
        except (urllib.error.URLError, TimeoutError, ValueError) as error:
            raise MapsUnavailable(f"Google Maps could not be reached: {error}") from error


def _point(location):
    lat_lng = (location or {}).get("latLng") or {}
    if "latitude" not in lat_lng or "longitude" not in lat_lng:
        return None
    return Point(lat=lat_lng["latitude"], lng=lat_lng["longitude"])

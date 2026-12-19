"""The maps app's public API. Other apps call these functions; nothing else.

    from maps import services as maps

    route = maps.compute_route(RouteQuery("Heathrow T5", "Mayfair", city="london"))
    point = maps.geocode("The Savoy, London", city="london")
    maps.queue_route(booking)      # any model with maps.models.RouteFields
    maps.directions_link("Heathrow T5", "Mayfair")

Results are cached for a day, so repeated questions (the website's preview,
then the saved booking) cost one provider call.
"""

import hashlib
import json
import logging
from urllib.parse import urlencode

from django.core.cache import cache

from .providers import get_provider
from .regions import language_or_default, region_for_city
from .types import MapsUnavailable, Point, Route, RouteQuery

logger = logging.getLogger(__name__)

CACHE_SECONDS = 60 * 60 * 24
# "Not found" is cached too, so repeated typos don't cost a call each.
_NOT_FOUND = False


def is_enabled():
    """True when the configured provider can answer (e.g. its key is set)."""
    return get_provider().is_configured()


def _provider():
    provider = get_provider()
    if not provider.is_configured():
        raise MapsUnavailable(f"The {provider.name} maps provider is not configured")
    return provider


def _cached(kind, parts, compute):
    source = json.dumps([kind, *[str(part).strip().casefold() for part in parts]])
    key = f"maps:{kind}:" + hashlib.sha256(source.encode()).hexdigest()
    value = cache.get(key)
    if value is None:
        result = compute()
        value = result.as_dict() if hasattr(result, "as_dict") else result
        cache.set(key, value if value is not None else _NOT_FOUND, CACHE_SECONDS)
    return value or None


def compute_route(query: RouteQuery):
    """The driving route for `query`, or just the located pickup without a destination.

    Returns None when the provider finds no such place or road. Raises
    MapsUnavailable when maps are off or the provider can't be reached.
    """
    provider = _provider()
    origin, destination = query.origin.strip(), query.destination.strip()
    region, language = region_for_city(query.city), language_or_default(query.language)

    if destination:
        value = _cached(
            "route",
            [provider.name, origin, destination, region, language],
            lambda: provider.route(origin, destination, region=region, language=language),
        )
        return Route.from_dict(value) if value else None

    point = geocode(origin, city=query.city, language=language)
    return Route(origin=point) if point else None


def geocode(address, *, city="", language="en"):
    """The point for an address, or None when the provider finds no such place."""
    provider = _provider()
    region, language = region_for_city(city), language_or_default(language)
    value = _cached(
        "geocode",
        [provider.name, address, region, language],
        lambda: _point_dict(provider.geocode(address.strip(), region=region, language=language)),
    )
    return Point(**value) if value else None


def _point_dict(point):
    return {"lat": point.lat, "lng": point.lng} if point else None


def refresh_route(instance):
    """Works out and saves the route of a model with RouteFields, now.

    Returns True when a route was found. Raises MapsUnavailable on outages.
    """
    route = compute_route(instance.route_query())
    instance.set_route(route)
    instance.save(update_fields=instance.route_update_fields())
    return route is not None


def queue_route(instance):
    """Works the route out in the background (Celery). Never raises: a missing route
    must never break the operation that asked for it (a booking, a quote...)."""
    if not is_enabled():
        return
    from .tasks import save_route

    try:
        save_route.delay(instance._meta.label, instance.pk)
    except Exception:
        logger.exception("Could not queue the route for %s %s", instance._meta.label, instance.pk)


def directions_link(origin, destination=""):
    """A Google Maps link for the journey (no key needed): handy in admin screens and emails."""
    if not destination:
        return "https://www.google.com/maps/search/?" + urlencode({"api": 1, "query": origin})
    return "https://www.google.com/maps/dir/?" + urlencode({"api": 1, "origin": origin, "destination": destination})


def describe_route(distance_meters, duration_seconds):
    """'24.5 km (15.2 mi) · about 35 min', for staff screens and messages."""
    if distance_meters is None:
        return ""
    minutes = round((duration_seconds or 0) / 60)
    hours, minutes = divmod(minutes, 60)
    duration = f"{hours} h {minutes} min" if hours else f"{minutes} min"
    return f"{distance_meters / 1000:.1f} km ({distance_meters / 1609.344:.1f} mi) · about {duration}"


__all__ = [
    "MapsUnavailable",
    "Point",
    "Route",
    "RouteQuery",
    "compute_route",
    "describe_route",
    "directions_link",
    "geocode",
    "is_enabled",
    "queue_route",
    "refresh_route",
]

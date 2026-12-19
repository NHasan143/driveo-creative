"""Values the maps app hands to the rest of the platform. Provider-neutral."""

from dataclasses import asdict, dataclass


class MapsUnavailable(Exception):
    """Maps are switched off (no key), or the provider could not be reached. Try again later."""


# The old name, kept so callers reading "routing" still find it.
RoutingUnavailable = MapsUnavailable


@dataclass(frozen=True)
class Point:
    lat: float
    lng: float


@dataclass(frozen=True)
class Route:
    """One journey. Without a destination it is just the located pickup point."""

    origin: Point
    destination: Point | None = None
    distance_meters: int | None = None
    duration_seconds: int | None = None
    # The provider's encoded polyline (Google format) of the road taken.
    polyline: str = ""

    def as_dict(self):
        return asdict(self)

    @classmethod
    def from_dict(cls, value):
        destination = value.get("destination")
        return cls(
            origin=Point(**value["origin"]),
            destination=Point(**destination) if destination else None,
            distance_meters=value.get("distance_meters"),
            duration_seconds=value.get("duration_seconds"),
            polyline=value.get("polyline", ""),
        )

    @property
    def distance_km(self):
        return None if self.distance_meters is None else self.distance_meters / 1000

    @property
    def distance_miles(self):
        return None if self.distance_meters is None else self.distance_meters / 1609.344


@dataclass(frozen=True)
class RouteQuery:
    """What to route: addresses as typed, plus hints for the provider."""

    origin: str
    destination: str = ""
    # Content city id, e.g. "london"; mapped to a region code (maps/regions.py).
    city: str = ""
    language: str = "en"

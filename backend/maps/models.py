"""RouteFields: give any model a stored route (pickup/destination points, distance,
driving time, road line) by inheriting it and saying what to route.

    class Quote(RouteFields, models.Model):
        start = models.CharField(...)
        end = models.CharField(...)

        def route_query(self):
            return RouteQuery(self.start, self.end, city=self.city)

    maps.services.queue_route(quote)   # after saving; fills the fields in the background

The maps app has no tables of its own: the fields live on each model using it.
"""

from django.db import models

from .types import Point, Route, RouteQuery

ROUTE_FIELDS = [
    "pickup_lat",
    "pickup_lng",
    "destination_lat",
    "destination_lng",
    "route_distance_m",
    "route_duration_s",
    "route_polyline",
]


class RouteFields(models.Model):
    # Empty when maps are off or no road was found; pickup only for a single place.
    pickup_lat = models.FloatField(null=True, blank=True)
    pickup_lng = models.FloatField(null=True, blank=True)
    destination_lat = models.FloatField(null=True, blank=True)
    destination_lng = models.FloatField(null=True, blank=True)
    route_distance_m = models.PositiveIntegerField("distance (m)", null=True, blank=True)
    route_duration_s = models.PositiveIntegerField("driving time (s)", null=True, blank=True)
    # The provider's encoded polyline of the road taken.
    route_polyline = models.TextField(blank=True)

    class Meta:
        abstract = True

    def route_query(self) -> RouteQuery:
        """What to route. Each model using RouteFields says which of its fields."""
        raise NotImplementedError(f"{type(self).__name__} must define route_query()")

    def route_update_fields(self):
        """Fields to save after a route change (plus `updated_at` when the model has it)."""
        names = {field.name for field in self._meta.get_fields()}
        return [*ROUTE_FIELDS, *(["updated_at"] if "updated_at" in names else [])]

    def set_route(self, route: Route | None):
        """Copies a route onto the fields (None clears them). Does not save."""
        destination = route.destination if route else None
        self.pickup_lat = route.origin.lat if route else None
        self.pickup_lng = route.origin.lng if route else None
        self.destination_lat = destination.lat if destination else None
        self.destination_lng = destination.lng if destination else None
        self.route_distance_m = route.distance_meters if route else None
        self.route_duration_s = route.duration_seconds if route else None
        self.route_polyline = route.polyline if route else ""

    def get_route(self) -> Route | None:
        """The stored route, or None before it has been worked out."""
        if self.pickup_lat is None or self.pickup_lng is None:
            return None
        has_destination = self.destination_lat is not None and self.destination_lng is not None
        return Route(
            origin=Point(self.pickup_lat, self.pickup_lng),
            destination=Point(self.destination_lat, self.destination_lng) if has_destination else None,
            distance_meters=self.route_distance_m,
            duration_seconds=self.route_duration_s,
            polyline=self.route_polyline,
        )

    @property
    def route(self):
        """The stored route as the API returns it (a dict), or None."""
        route = self.get_route()
        return route.as_dict() if route else None

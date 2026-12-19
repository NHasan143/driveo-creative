"""RouteAdminMixin: a "Route" row (distance, driving time, Google Maps link) for any
ModelAdmin whose model uses RouteFields. Add "route_summary" to its fields."""

from django.contrib import admin
from django.utils.html import format_html

from .services import describe_route, directions_link


class RouteAdminMixin:
    @admin.display(description="Route")
    def route_summary(self, obj):
        query = obj.route_query()
        url = directions_link(query.origin, query.destination)
        if obj.route_distance_m is not None:
            summary = describe_route(obj.route_distance_m, obj.route_duration_s)
        elif obj.pickup_lat is not None:
            summary = "Pickup located (no destination)"
        else:
            summary = "Not worked out yet"
        return format_html('{} · <a href="{}" target="_blank" rel="noopener">Open in Google Maps</a>', summary, url)

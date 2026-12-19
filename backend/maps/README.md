# maps: routes, distances and places for the whole platform

Everything about maps lives in this app. Other apps (bookings today; fleets, tours,
quotes, chauffeur assignment later) use it through a small public API and never call
Google themselves. To change or add a map feature, you only edit this app.

## Layout

| File | What it holds |
| --- | --- |
| `services.py` | **The public API.** `compute_route`, `geocode`, `refresh_route`, `queue_route`, `directions_link`, `describe_route`, `is_enabled` |
| `types.py` | Provider-neutral values: `Point`, `Route`, `RouteQuery`, and the `MapsUnavailable` error |
| `models.py` | `RouteFields`, an abstract model mixin that stores a route on any model |
| `serializers.py` | `RouteField` (adds a stored route to any DRF serializer), `AddressField`, the preview serializer |
| `admin.py` | `RouteAdminMixin`: a "Route" row (distance, driving time, Google Maps link) for any ModelAdmin |
| `tasks.py` | `save_route`: the Celery task that works out and saves a route in the background |
| `views.py`, `urls.py` | `POST /api/v1/routes/`: the route the website draws while a customer types |
| `regions.py` | City id → country code hints (`london` → `gb`), and the supported languages |
| `providers/` | One class per maps service. `base.py` is the contract; `google.py` is the one in use |

The app has no database tables. Route columns live on each model that uses `RouteFields`.

## Use it from another app

**Work out a route or a place** (cached for a day):

```python
from maps import services as maps
from maps.types import MapsUnavailable, RouteQuery

try:
    route = maps.compute_route(RouteQuery("Heathrow T5", "Mayfair", city="london", language="en"))
except MapsUnavailable:
    route = None  # maps off (no key) or Google down: carry on without it
if route:
    route.distance_meters, route.duration_seconds, route.distance_miles, route.polyline

point = maps.geocode("The Savoy, London", city="london")  # Point(lat, lng) or None
```

`compute_route` returns `None` when Google finds no such place or road. It raises
`MapsUnavailable` when maps are switched off or Google can't be reached.

**Store a route on a model:**

```python
from maps.models import RouteFields
from maps.types import RouteQuery

class Tour(RouteFields, models.Model):
    start = models.CharField(max_length=300)
    finish = models.CharField(max_length=300, blank=True)
    city = models.CharField(max_length=64)

    def route_query(self):  # which fields to route between
        return RouteQuery(self.start, self.finish, city=self.city)
```

Run `makemigrations`. The model gains `pickup_lat/lng`, `destination_lat/lng`,
`route_distance_m`, `route_duration_s` and `route_polyline`.

Then, after saving (inside a transaction, use `transaction.on_commit`):

```python
maps.queue_route(tour)    # background (Celery); never raises; skipped when maps are off
maps.refresh_route(tour)  # or right now; raises MapsUnavailable on outages
tour.get_route()          # Route or None
tour.route                # the same as a dict, as the API returns it
```

**Show it in the API and the admin:**

```python
from maps.serializers import RouteField
from maps.admin import RouteAdminMixin

class TourSerializer(serializers.ModelSerializer):
    route = RouteField()  # {origin, destination, distance_meters, duration_seconds, polyline} or null

class TourAdmin(RouteAdminMixin, admin.ModelAdmin):
    readonly_fields = [..., "route_summary"]
```

Bookings are the worked example: `bookings/models.py` (`route_query`), `bookings/views.py`
(`queue_route` after creating, and after changing an address), `bookings/admin.py`, and
`bookings/serializers.py`.

## Add a map feature

1. Add a method to `providers/base.py` (the contract), for example
   `def travel_time_matrix(self, origins, destinations, ...)`.
2. Implement it in `providers/google.py`. Return values from `types.py`, add a new
   dataclass there if needed, and raise `MapsUnavailable` on outages.
3. Expose it as a function in `services.py`, with caching through `_cached` if it calls Google.
4. If the website needs it, add a view in `views.py` and its URL in `urls.py`.
5. Test it in `tests.py`, mocking `maps.providers.google.urllib.request.urlopen`.

Enable the matching Google API on the server key. Each Google API is billed separately,
with its own free monthly amount.

## Change provider

Write `providers/<name>.py` with a `MapsProvider` subclass, register it in
`providers/__init__.py` (`PROVIDERS`), and set `MAPS_PROVIDER=<name>`. Callers don't change.

## Settings

| Setting | Meaning |
| --- | --- |
| `GOOGLE_MAPS_SERVER_KEY` | Server key: Routes API + Geocoding API, restricted to the server's IP. Empty = maps off |
| `MAPS_PROVIDER` | `google` (default) |
| `ROUTES_RATE` | Route previews per visitor IP, DRF syntax, default `120/hour` |
| `MAPS_CITY_REGIONS` | Optional override of `regions.py` (`{"london": "gb", ...}`) |

The website's browser key (map display and address suggestions) is separate:
`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` in `frontend/.env.local`.

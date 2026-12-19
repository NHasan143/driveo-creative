import io
import json
import urllib.error
from unittest import mock

from django.core.cache import cache
from django.db import models
from django.test import SimpleTestCase, TestCase, override_settings
from django.urls import reverse

from . import services
from .admin import RouteAdminMixin
from .models import ROUTE_FIELDS, RouteFields
from .types import MapsUnavailable, Point, Route, RouteQuery

ROUTE_KEY = {"GOOGLE_MAPS_SERVER_KEY": "test-server-key"}
URLOPEN = "maps.providers.google.urllib.request.urlopen"


def google_response(payload):
    response = mock.MagicMock()
    response.__enter__.return_value = io.BytesIO(json.dumps(payload).encode())
    return response


def drive_response(distance=24500, duration="2100s"):
    """A Routes API answer: Heathrow T5 → Mayfair."""
    return google_response(
        {
            "routes": [
                {
                    "distanceMeters": distance,
                    "duration": duration,
                    "polyline": {"encodedPolyline": "_p~iF~ps|U_ulLnnqC"},
                    "legs": [
                        {
                            "startLocation": {"latLng": {"latitude": 51.47, "longitude": -0.4543}},
                            "endLocation": {"latLng": {"latitude": 51.5099, "longitude": -0.1478}},
                        }
                    ],
                }
            ]
        }
    )


def geocode_response():
    return google_response({"status": "OK", "results": [{"geometry": {"location": {"lat": 51.5, "lng": -0.12}}}]})


class Trip(RouteFields):
    """A model of the kind another app would add (never saved in these tests)."""

    start = models.CharField(max_length=100)
    end = models.CharField(max_length=100, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        app_label = "maps"
        managed = False

    def route_query(self):
        return RouteQuery(self.start, self.end, city="paris")


@override_settings(**ROUTE_KEY)
class ServiceTests(SimpleTestCase):
    def setUp(self):
        cache.clear()
        patcher = mock.patch(URLOPEN)
        self.urlopen = patcher.start()
        self.addCleanup(patcher.stop)

    def test_drive_route_is_parsed_and_cached(self):
        self.urlopen.return_value = drive_response()
        route = services.compute_route(RouteQuery("Heathrow T5", "Mayfair", city="london", language="fr"))

        self.assertEqual((route.distance_meters, route.duration_seconds), (24500, 2100))
        self.assertEqual((route.origin, route.destination.lng), (Point(51.47, -0.4543), -0.1478))
        self.assertAlmostEqual(route.distance_miles, 15.22, places=2)
        request = self.urlopen.call_args.args[0]
        body = json.loads(request.data)
        self.assertEqual((body["regionCode"], body["languageCode"]), ("gb", "fr"))
        self.assertEqual(request.get_header("X-goog-api-key"), "test-server-key")

        services.compute_route(RouteQuery("heathrow t5 ", "Mayfair", city="london", language="fr"))
        self.assertEqual(self.urlopen.call_count, 1)  # Same trip, other spelling: cached.

    def test_no_destination_locates_the_pickup(self):
        self.urlopen.return_value = geocode_response()
        route = services.compute_route(RouteQuery("The Savoy", city="london"))
        self.assertEqual((route.origin, route.destination, route.distance_meters), (Point(51.5, -0.12), None, None))
        self.assertIn("geocode", self.urlopen.call_args.args[0].full_url)

    def test_geocode(self):
        self.urlopen.return_value = geocode_response()
        self.assertEqual(services.geocode("The Savoy"), Point(51.5, -0.12))
        self.urlopen.return_value = google_response({"status": "ZERO_RESULTS"})
        self.assertIsNone(services.geocode("Nowhere at all"))

    def test_no_road_is_none_and_cached(self):
        self.urlopen.return_value = google_response({})
        query = RouteQuery("Heathrow", "New York", city="london")
        self.assertIsNone(services.compute_route(query))
        self.assertIsNone(services.compute_route(query))
        self.assertEqual(self.urlopen.call_count, 1)

    def test_outage_raises(self):
        self.urlopen.side_effect = urllib.error.URLError("offline")
        with self.assertRaises(MapsUnavailable):
            services.compute_route(RouteQuery("Heathrow", "Mayfair"))

    @override_settings(GOOGLE_MAPS_SERVER_KEY="")
    def test_without_a_key_maps_are_off(self):
        self.assertFalse(services.is_enabled())
        with self.assertRaises(MapsUnavailable):
            services.compute_route(RouteQuery("Heathrow", "Mayfair"))
        self.urlopen.assert_not_called()

    def test_links_and_descriptions(self):
        self.assertEqual(
            services.directions_link("Heathrow T5", "Mayfair"),
            "https://www.google.com/maps/dir/?api=1&origin=Heathrow+T5&destination=Mayfair",
        )
        self.assertIn("search", services.directions_link("The Savoy"))
        self.assertEqual(services.describe_route(24500, 3900), "24.5 km (15.2 mi) · about 1 h 5 min")
        self.assertEqual(services.describe_route(None, None), "")


class RouteFieldsTests(SimpleTestCase):
    def test_set_and_get_route(self):
        trip = Trip(start="Gare du Nord", end="Orly")
        self.assertIsNone(trip.route)
        route = Route(Point(48.88, 2.35), Point(48.72, 2.37), 21000, 1800, "abc")
        trip.set_route(route)
        self.assertEqual(trip.get_route(), route)
        self.assertEqual(trip.route["distance_meters"], 21000)
        trip.set_route(None)
        self.assertIsNone(trip.route)
        self.assertEqual(trip.route_update_fields(), [*ROUTE_FIELDS, "updated_at"])

    @override_settings(**ROUTE_KEY)
    def test_refresh_route_saves_only_route_fields(self):
        cache.clear()
        trip = Trip(start="Gare du Nord", end="Orly")
        with mock.patch(URLOPEN, return_value=drive_response()), mock.patch.object(Trip, "save") as save:
            self.assertTrue(services.refresh_route(trip))
        save.assert_called_once_with(update_fields=[*ROUTE_FIELDS, "updated_at"])
        self.assertEqual(trip.route_distance_m, 24500)

    def test_admin_summary(self):
        trip = Trip(start="Gare du Nord", end="Orly")
        self.assertIn("Not worked out yet", RouteAdminMixin().route_summary(trip))
        trip.set_route(Route(Point(48.88, 2.35), Point(48.72, 2.37), 21000, 1800))
        summary = RouteAdminMixin().route_summary(trip)
        self.assertIn("21.0 km", summary)
        self.assertIn("origin=Gare+du+Nord", summary)


@override_settings(**ROUTE_KEY)
class RoutePreviewTests(TestCase):
    url = reverse("route-preview")

    def setUp(self):
        cache.clear()
        patcher = mock.patch(URLOPEN)
        self.urlopen = patcher.start()
        self.addCleanup(patcher.stop)

    def post(self, data):
        return self.client.post(self.url, data, content_type="application/json")

    def test_route(self):
        self.urlopen.return_value = drive_response()
        response = self.post({"origin": "Heathrow T5", "destination": "Mayfair", "city": "london"})
        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(response.json()["distance_meters"], 24500)

    def test_not_found_and_unavailable(self):
        self.urlopen.return_value = google_response({})
        response = self.post({"origin": "Nowhere", "destination": "Elsewhere"})
        self.assertEqual((response.status_code, response.json()["code"]), (404, "not_found"))

        self.urlopen.side_effect = urllib.error.URLError("offline")
        response = self.post({"origin": "Somewhere new", "destination": "Mayfair"})
        self.assertEqual((response.status_code, response.json()["code"]), (503, "unavailable"))

    def test_addresses_are_cleaned(self):
        self.urlopen.return_value = drive_response()
        self.post({"origin": "Heathrow\x00 <b>T5</b>", "destination": "Mayfair"})
        body = json.loads(self.urlopen.call_args.args[0].data)
        self.assertEqual(body["origin"]["address"], "Heathrow b T5 /b")

    @override_settings(GOOGLE_MAPS_SERVER_KEY="")
    def test_without_a_key(self):
        self.assertEqual(self.post({"origin": "Heathrow"}).status_code, 503)

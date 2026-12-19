import re

from rest_framework import serializers

from .regions import LANGUAGES

_UNSAFE_CHARS = re.compile(r"[\x00-\x1f\x7f<>]")
_WHITESPACE = re.compile(r"\s+")


class AddressField(serializers.CharField):
    """An address as typed: control characters and angle brackets removed, spaces collapsed."""

    def to_internal_value(self, data):
        value = super().to_internal_value(data)
        return _WHITESPACE.sub(" ", _UNSAFE_CHARS.sub(" ", value)).strip()


class RouteField(serializers.ReadOnlyField):
    """Adds a RouteFields model's stored route to any serializer, under any name:
    `route = RouteField()` → {origin, destination, distance_meters, duration_seconds, polyline} or null."""

    def get_attribute(self, instance):
        return instance.route


class RoutePreviewSerializer(serializers.Serializer):
    """POST /api/v1/routes/: the route the website draws while the customer types."""

    origin = AddressField(min_length=2, max_length=300)
    destination = AddressField(max_length=300, allow_blank=True, required=False, default="")
    city = serializers.CharField(max_length=64, allow_blank=True, required=False, default="")
    locale = serializers.ChoiceField(choices=sorted(LANGUAGES), default="en")

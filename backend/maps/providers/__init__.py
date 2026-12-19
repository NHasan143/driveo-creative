"""Which maps provider answers. MAPS_PROVIDER picks one by name (default "google")."""

from django.conf import settings
from django.utils.module_loading import import_string

PROVIDERS = {
    "google": "maps.providers.google.GoogleMapsProvider",
}


def get_provider():
    name = getattr(settings, "MAPS_PROVIDER", "") or "google"
    return import_string(PROVIDERS[name])()

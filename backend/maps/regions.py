"""Region hints, so "Terminal 5" or "Gare du Nord" resolve in the right country.

Keys are content city ids (backend/content/). Add a city here, or override the
whole mapping with the MAPS_CITY_REGIONS setting.
"""

from django.conf import settings

DEFAULT_CITY_REGIONS = {"london": "gb", "paris": "fr", "bulgaria": "bg", "dubai": "ae"}
LANGUAGES = {"en", "fr", "bg", "ar"}


def region_for_city(city):
    regions = getattr(settings, "MAPS_CITY_REGIONS", None) or DEFAULT_CITY_REGIONS
    return regions.get(city or "", "")


def language_or_default(language):
    return language if language in LANGUAGES else "en"

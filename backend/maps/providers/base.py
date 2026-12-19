"""The contract every maps provider implements. Add a provider by subclassing this."""

from abc import ABC, abstractmethod


class MapsProvider(ABC):
    """A maps service (Google today). Methods return maps.types values, or None when the
    provider finds no such place or road, and raise MapsUnavailable on outages."""

    name = "base"

    @abstractmethod
    def is_configured(self):
        """True when the provider has what it needs (keys) to answer."""

    @abstractmethod
    def route(self, origin, destination, *, region="", language="en"):
        """Driving route between two addresses → Route, or None."""

    @abstractmethod
    def geocode(self, address, *, region="", language="en"):
        """The point for an address → Point, or None."""

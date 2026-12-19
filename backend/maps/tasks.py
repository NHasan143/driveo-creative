from celery import shared_task
from django.apps import apps

from .types import MapsUnavailable

MAX_RETRIES = 3


@shared_task(bind=True, max_retries=MAX_RETRIES, acks_late=True)
def save_route(self, model_label, pk):
    """Works out and saves the route of any RouteFields model, e.g. ("bookings.Booking", 12).

    Retries after 1, 2 and 4 minutes when the provider is down, then gives up:
    the record stands without a route, and staff still have the addresses.
    """
    from .services import refresh_route

    instance = apps.get_model(model_label).objects.filter(pk=pk).first()
    if instance is None:
        return False
    try:
        return refresh_route(instance)
    except MapsUnavailable as exc:
        if self.request.retries >= self.max_retries:
            return False
        raise self.retry(exc=exc, countdown=60 * 2**self.request.retries) from exc

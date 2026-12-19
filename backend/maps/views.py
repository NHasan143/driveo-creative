import logging

from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from . import services
from .serializers import RoutePreviewSerializer
from .types import MapsUnavailable, RouteQuery

logger = logging.getLogger(__name__)


class RoutePreviewView(APIView):
    """POST /api/v1/routes/ {origin, destination?, city?, locale?} → the route to draw.

    200 {origin, destination, distance_meters, duration_seconds, polyline}
    (no destination: just the pickup point) · 404 {"code": "not_found"} when no
    such place or road · 503 {"code": "unavailable"} when maps are off or the
    provider can't be reached. No sign-in, so no CSRF check.
    """

    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "routes"

    def post(self, request):
        serializer = RoutePreviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        query = RouteQuery(data["origin"], data["destination"], city=data["city"], language=data["locale"])
        try:
            route = services.compute_route(query)
        except MapsUnavailable:
            logger.warning("Route preview unavailable", exc_info=True)
            return Response(
                {"code": "unavailable", "detail": "Maps are not available right now."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        if route is None:
            return Response(
                {"code": "not_found", "detail": "We could not find a road between these places."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(route.as_dict())

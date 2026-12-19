from django.urls import path

from .views import RoutePreviewView

urlpatterns = [
    path("routes/", RoutePreviewView.as_view(), name="route-preview"),
]

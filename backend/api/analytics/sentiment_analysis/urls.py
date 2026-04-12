"""
URL routes for the sentiment analytics API.

This module defines the public endpoints for retrieving and refreshing
semantic/sentiment analytics used by the frontend analytics dashboard.

Endpoints
---------
- ``sentiment/``:
  Returns the current sentiment analytics payload for the given query parameters
  (e.g. ``days``, ``sender``, ``max_messages``).

- ``sentiment/refresh/``:
  Triggers a refresh/recompute of sentiment analytics and returns the updated payload.

See Also
--------
api.analytics.sentiment_analysis.views
    View functions that implement the endpoint behavior.
"""

from django.urls import path

from .views import refresh_sentiment_analytics, sentiment_analytics
from .clinic_list import list_clinics

urlpatterns = [
    path("sentiment/", sentiment_analytics, name="sentiment_analytics"),
    path("sentiment/refresh/", refresh_sentiment_analytics, name="refresh_sentiment_analytics"),
    path("clinics/", list_clinics, name="list_clinics"),
]
from django.urls import path

from .views import refresh_sentiment_analytics, sentiment_analytics

urlpatterns = [
    path("sentiment/", sentiment_analytics, name="sentiment_analytics"),
    path("sentiment/refresh/", refresh_sentiment_analytics, name="refresh_sentiment_analytics"),
]
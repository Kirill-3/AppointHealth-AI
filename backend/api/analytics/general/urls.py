from django.urls import path
from .views import general_stats

urlpatterns = [
    path("stats/", general_stats, name="general_analytics_stats"),
]

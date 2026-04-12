from django.urls import path
from .views import general_stats, general_leaderboard

urlpatterns = [
    path("stats/", general_stats, name="general_analytics_stats"),
    path("leaderboard/", general_leaderboard, name="general_analytics_leaderboard"),
]
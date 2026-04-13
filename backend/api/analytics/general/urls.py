from django.urls import path
from .views import general_stats, general_leaderboard, admin_stats

urlpatterns = [
    path("stats/", general_stats, name="general_analytics_stats"),
    path("leaderboard/", general_leaderboard, name="general_analytics_leaderboard"),
    path("admin/stats/", admin_stats, name="admin_analytics_stats"),
]

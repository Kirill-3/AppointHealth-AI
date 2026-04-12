from django.urls import path
from .views import general_stats, admin_stats

urlpatterns = [
    path("stats/", general_stats, name="general_analytics_stats"),
    path("admin/stats/", admin_stats, name="admin_analytics_stats"),
]

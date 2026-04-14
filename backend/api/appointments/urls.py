from django.urls import path
from .views import create_appointment_view

urlpatterns = [
    path("create/", create_appointment_view),
]
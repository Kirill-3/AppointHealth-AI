from django.urls import path
from .views import create_appointment_view, cancel_appointment_view, reschedule_appointment_view

urlpatterns = [
    path("create/", create_appointment_view),
    path("reschedule/", reschedule_appointment_view),
    path("cancel/", cancel_appointment_view),
]
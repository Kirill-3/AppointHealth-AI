"""
URL configuration for the clinic_info app.

This module defines API endpoints for clinic-related data.

Endpoints:
- /details/ : Returns detailed information for clinics using ClinicDetailView.
"""
from django.urls import path
from .views import ClinicDetailView, UpdateClinicDetailView

urlpatterns = [
    path('details/', ClinicDetailView.as_view()),
    path('update/', UpdateClinicDetailView.as_view()),
]
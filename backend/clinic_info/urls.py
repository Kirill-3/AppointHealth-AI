"""
URL configuration for the clinic_info app.

This module defines API endpoints for clinic-related data.

Endpoints:
- /details/ : Returns detailed information for clinics using ClinicDetailView.
- /update/  : Handles POST requests to update clinic and clinic detail information
              using UpdateClinicDetailView.

Notes:
- The /update/ endpoint expects a clinic_id in the request body to identify
  which clinic and associated clinic details to update.
- Updates may affect both the clinics table (e.g., clinic_name) and the
  clinic_details table (e.g., contact info, location, services).
"""
from django.urls import path
from .views import ClinicDetailView, UpdateClinicDetailView, AutomationEmailListView, AutomationEmailDetailView, StaffListView, StaffUpdateView, StaffCreateView, StaffDeleteView,ClinicListView, ClinicDetailByIdView

urlpatterns = [
    path('details/', ClinicDetailView.as_view()),
    path("automation-emails/", AutomationEmailListView.as_view()),
    path("automation-emails/<uuid:email_id>/", AutomationEmailDetailView.as_view()),
    path('update/', UpdateClinicDetailView.as_view()),
    path('staff/', StaffListView.as_view()),
    path('staff/update/', StaffUpdateView.as_view()), 
    path('staff/create/', StaffCreateView.as_view()),
    path('staff/delete/', StaffDeleteView.as_view()),
    path('clinics/', ClinicListView.as_view()),
    path('clinics/<uuid:clinic_id>/', ClinicDetailByIdView.as_view()),
]
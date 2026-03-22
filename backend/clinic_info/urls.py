from django.urls import path
from .views import ClinicDetailView

urlpatterns = [
    path('details/', ClinicDetailView.as_view()),
]
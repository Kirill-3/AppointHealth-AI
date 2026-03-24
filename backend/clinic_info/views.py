"""
Views for the clinic_info app.

This module defines API views for retrieving clinic data.

Classes:
- ClinicDetailView(APIView): Handles GET requests to return detailed information
  about all clinics, serialized using ClinicDetailSerializer.
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import generics
from .models import ClinicDetail, AutomationEmail
from .serializers import ClinicDetailSerializer, AutomationEmailSerializer


class ClinicDetailView(APIView):
    def get(self, request):
        data = ClinicDetail.objects.all()
        serializer = ClinicDetailSerializer(data, many=True)
        return Response(serializer.data)
    
"""Automation Emails Section"""
class AutomationEmailListView(generics.ListAPIView):
    serializer_class = AutomationEmailSerializer

    def get_queryset(self):
        return AutomationEmail.objects.filter(
            clinic_id="c0000000-0000-0000-0000-000000000001"
        ).order_by("template_name")


class AutomationEmailDetailView(generics.RetrieveUpdateAPIView):
    queryset = AutomationEmail.objects.all()
    serializer_class = AutomationEmailSerializer
    lookup_field = "email_id"
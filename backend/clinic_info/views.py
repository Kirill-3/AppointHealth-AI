"""
Views for the clinic_info app.

This module defines API views for retrieving clinic data.

Classes:
- ClinicDetailView(APIView): Handles GET requests to return detailed information
  about all clinics, serialized using ClinicDetailSerializer.

- UpdateClinicDetailView(APIView):
  Handles POST requests to update clinic and clinic detail data.

    Functionality:
    - Requires a clinic_id in the request body to identify the clinic.
    - Updates the clinic_name in the clinics table if a new name is provided.
    - Prevents duplicate clinic names.
    - Updates related clinic_details fields (e.g., contact info, location,
      operating hours, services, and social media).

    Error Handling:
    - Returns 400 if clinic_id is missing or validation fails.
    - Returns 404 if the clinic or its details are not found.
    - Returns 500 for unexpected server errors.

Notes:
- Uses partial updates, so only provided fields are modified.
- Assumes a one-to-one relationship between Clinic and ClinicDetail.
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import generics
from .models import Clinic, ClinicDetail, AutomationEmail
from .serializers import ClinicDetailSerializer, ClinicDetailUpdateSerializer, AutomationEmailSerializer
from rest_framework import status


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


class UpdateClinicDetailView(APIView):
    def post(self, request):
        try:
            clinic_id = request.data.get("clinic_id")

            if not clinic_id:
                return Response(
                    {"error": "clinic_id is required"},
                    status=status.HTTP_400_BAD_REQUEST
                )

          
            clinic = Clinic.objects.get(clinic_id=clinic_id)

            new_name = request.data.get("clinic_name")

            if new_name and new_name != clinic.clinic_name:
                if Clinic.objects.filter(clinic_name=new_name)\
                        .exclude(clinic_id=clinic.clinic_id)\
                        .exists():
                    return Response(
                        {"error": "Clinic name already exists"},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                clinic.clinic_name = new_name
                clinic.save()

            clinic_detail = ClinicDetail.objects.get(clinic=clinic)

            serializer = ClinicDetailUpdateSerializer(
                clinic_detail,
                data=request.data,
                partial=True
            )

            if serializer.is_valid():
                serializer.save()
                return Response({"message": "Clinic updated successfully!"})

            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        except Clinic.DoesNotExist:
            return Response(
                {"error": "Clinic not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        except ClinicDetail.DoesNotExist:
            return Response(
                {"error": "Clinic details not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

from .models import Staff
from .serializers import StaffSerializer

class StaffListView(APIView):
    def get(self, request):
        clinic_id = request.query_params.get("clinic_id")

        staff = Staff.objects.select_related("role")

        if clinic_id:
            staff = staff.filter(clinic_id=clinic_id)

        serializer = StaffSerializer(staff, many=True)
        return Response(serializer.data)
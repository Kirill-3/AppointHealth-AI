"""
Views for the clinic_info app.

This module defines API views for retrieving clinic data.

Classes:
- ClinicDetailView(APIView): Handles GET requests to return detailed information
  about all clinics, serialized using ClinicDetailSerializer.
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Clinic, ClinicDetail
from .serializers import ClinicDetailSerializer, ClinicDetailUpdateSerializer


class ClinicDetailView(APIView):
    def get(self, request):
        data = ClinicDetail.objects.all()
        serializer = ClinicDetailSerializer(data, many=True)
        return Response(serializer.data)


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
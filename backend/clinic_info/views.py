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
from .models import Clinic, ClinicDetail, AutomationEmail, Staff
from .serializers import ClinicDetailSerializer, ClinicDetailUpdateSerializer, AutomationEmailSerializer, StaffSerializer, StaffUpdateSerializer, StaffCreateSerializer, AdminClinicListSerializer
from rest_framework import status


def get_clinic_owner(request):
    """Return the session clinic_id or an error Response if the user is unauthenticated or has no clinic assigned."""
    staff_id = request.session.get("staff_id")
    role_name = request.session.get("role_name")
    session_clinic_id = request.session.get("clinic_id")
    requested_clinic_id = request.query_params.get("clinic_id") or request.data.get("clinic_id")

    if not staff_id:
        return None, Response(
            {"error": "Authentication required."},
            status=status.HTTP_401_UNAUTHORIZED,
        )
    if role_name == "admin":
        if not requested_clinic_id:
            return None, Response(
                {"error": "clinic_id is required for admin users."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return requested_clinic_id, None

    if not session_clinic_id:
        return None, Response(
            {"error": "No clinic associated with this account."},
            status=status.HTTP_403_FORBIDDEN,
        )

    return session_clinic_id, None

class AdminClinicListView(APIView):
    def get(self, request):
        staff_id = request.session.get("staff_id")
        role_name = request.session.get("role_name")

        if not staff_id:
            return Response({"error": "Authentication required."}, status=401)

        if role_name != "admin":
            return Response({"error": "Admin access required."}, status=403)

        clinics = Clinic.objects.all().order_by("clinic_name")
        serializer = AdminClinicListSerializer(clinics, many=True)
        return Response(serializer.data)

class ClinicDetailView(APIView):
    def get(self, request):
        clinic_id, err = get_clinic_owner(request)
        if err:
            return err

        data = ClinicDetail.objects.filter(clinic_id=clinic_id)
        serializer = ClinicDetailSerializer(data, many=True)
        return Response(serializer.data)
    
"""Automation Emails Section"""
class AutomationEmailListView(generics.ListAPIView):
    serializer_class = AutomationEmailSerializer

    def get_queryset(self):
        clinic_id, err = get_clinic_owner(self.request)
        if err:
            return AutomationEmail.objects.none()

        return AutomationEmail.objects.filter(
            clinic_id=clinic_id
        ).order_by("template_name")


class AutomationEmailDetailView(generics.RetrieveUpdateAPIView):
    queryset = AutomationEmail.objects.all()
    serializer_class = AutomationEmailSerializer
    lookup_field = "email_id"


class UpdateClinicDetailView(APIView):
    """
    Open clinic update endpoint — no auth/session checks, works like StaffUpdateView.
    Expects clinic_id in the request body.
    """

    def post(self, request):
        clinic_id = request.data.get("clinic_id")
        if not clinic_id:
            return Response({"error": "clinic_id is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            clinic = Clinic.objects.get(clinic_id=clinic_id)
        except Clinic.DoesNotExist:
            return Response({"error": "Clinic not found"}, status=status.HTTP_404_NOT_FOUND)

        try:
            clinic_detail = ClinicDetail.objects.get(clinic=clinic)
        except ClinicDetail.DoesNotExist:
            return Response({"error": "Clinic details not found"}, status=status.HTTP_404_NOT_FOUND)

        new_name = request.data.get("clinic_name")
        if new_name:
            clinic.clinic_name = new_name
            clinic.save()

        serializer = ClinicDetailUpdateSerializer(clinic_detail, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Clinic updated successfully!"})
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
class StaffListView(APIView):
    def get(self, request):
        clinic_id, err = get_clinic_owner(request)
        if err:
            return err

        staff = Staff.objects.select_related("role")

        if clinic_id:
            staff = staff.filter(clinic_id=clinic_id)

        serializer = StaffSerializer(staff, many=True)
        return Response(serializer.data)


class StaffUpdateView(APIView):
    """
    Handles updating a staff member.
    """

    def post(self, request):
        clinic_id, err = get_clinic_owner(request)
        if err:
            return err

        staff_id = request.data.get("staff_id")
        if not staff_id:
            return Response({"error": "staff_id is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            staff = Staff.objects.get(staff_id=staff_id, clinic_id=clinic_id)
        except Staff.DoesNotExist:
            return Response({"error": "Staff member not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = StaffUpdateSerializer(staff, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Staff updated successfully!"})
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
class StaffCreateView(APIView):
    """
    Handles creating a new staff member.
    """

    def post(self, request):
        clinic_id, err = get_clinic_owner(request)
        if err:
            return err

        data = request.data.copy()
        data["clinic_id"] = clinic_id

        serializer = StaffCreateSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Staff created successfully!"}, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)    
    
class StaffDeleteView(APIView):
    """
    Handles deleting a staff member.
    Expects 'staff_id' in the request body.
    """

    def post(self, request):
        clinic_id, err = get_clinic_owner(request)
        if err:
            return err

        staff_id = request.data.get("staff_id")
        if not staff_id:
            return Response(
                {"error": "staff_id is required"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            staff_member = Staff.objects.get(staff_id=staff_id, clinic_id=clinic_id)
        except Staff.DoesNotExist:
            return Response(
                {"error": "Staff member not found"}, 
                status=status.HTTP_404_NOT_FOUND
            )

        staff_member.delete()
        return Response({"message": "Staff deleted successfully!"}, status=status.HTTP_200_OK)    
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Appointment
from .serializers import AppointmentSerializer
from clinic_info.models import Staff, Clinic
from .utils import is_time_conflict

from datetime import datetime


class CreateAppointmentView(APIView):
    def post(self, request):
        clinic_id = request.data.get("clinic_id")
        staff_id = request.data.get("staff_id")

        start_time = request.data.get("start_time")
        end_time = request.data.get("end_time")

        if not all([clinic_id, start_time, end_time]):
            return Response({"error": "Missing required fields"}, status=400)

        try:
            clinic = Clinic.objects.get(clinic_id=clinic_id)
        except Clinic.DoesNotExist:
            return Response({"error": "Invalid clinic"}, status=404)

        staff = None
        if staff_id:
            try:
                staff = Staff.objects.get(staff_id=staff_id)
            except Staff.DoesNotExist:
                return Response({"error": "Invalid staff"}, status=404)

        # 🔥 conflict check
        if staff and is_time_conflict(staff, start_time, end_time):
            return Response(
                {"error": "Time slot already booked"},
                status=status.HTTP_409_CONFLICT
            )

        serializer = AppointmentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(clinic=clinic, staff=staff)
            return Response(serializer.data, status=201)

        return Response(serializer.errors, status=400)
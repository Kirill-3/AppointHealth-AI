import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from .serializers import AppointmentCreateSerializer ,AppointmentCancelSerializer, AppointmentRescheduleSerializer
from .services import create_appointment, cancel_appointment, reschedule_appointment


@csrf_exempt
def create_appointment_view(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST only"}, status=405)

    try:
        data = json.loads(request.body)

        serializer = AppointmentCreateSerializer(data=data)
        if not serializer.is_valid():
            return JsonResponse(serializer.errors, status=400)

        appointment = create_appointment(serializer.validated_data)

        return JsonResponse({
            "success": True,
            "appointment_id": str(appointment.appointment_id)
        })

    except Exception as e:
        return JsonResponse({
            "success": False,
            "error": str(e)
        }, status=400)
    
    
@csrf_exempt
def reschedule_appointment_view(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST only"}, status=405)

    try:
        data = json.loads(request.body)

        serializer = AppointmentRescheduleSerializer(data=data)
        if not serializer.is_valid():
            return JsonResponse(serializer.errors, status=400)

        appointment = reschedule_appointment(serializer.validated_data)

        return JsonResponse({
            "success": True,
            "appointment_id": str(appointment.appointment_id),
            "appointment_status": appointment.appointment_status,
            "appointment_datetime": appointment.appointment_datetime.isoformat(),
        })

    except Exception as e:
        return JsonResponse({
            "success": False,
            "error": str(e)
        }, status=400)


@csrf_exempt
def cancel_appointment_view(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST only"}, status=405)

    try:
        data = json.loads(request.body)

        serializer = AppointmentCancelSerializer(data=data)
        if not serializer.is_valid():
            return JsonResponse(serializer.errors, status=400)

        appointment = cancel_appointment(serializer.validated_data)

        return JsonResponse({
            "success": True,
            "appointment_id": str(appointment.appointment_id),
            "appointment_status": appointment.appointment_status,
        })

    except Exception as e:
        return JsonResponse({
            "success": False,
            "error": str(e)
        }, status=400)

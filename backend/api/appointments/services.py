from .models import Appointment


ALLOWED_STATUSES = {
    "cancelled",
    "rearranged",
    "going ahead",
    "no show",
    "completed"
}


def create_appointment(data):
    status = data.get("appointment_status", "going ahead")

    if status not in ALLOWED_STATUSES:
        raise ValueError("Invalid appointment status")

    appointment = Appointment.objects.create(
        customer_id=data["customer_id"],
        clinic_id=data["clinic_id"],
        appointment_type_id=data["appointment_type_id"],
        appointment_datetime=data["appointment_datetime"],
        appointment_status=status,

        staff_id=data.get("staff_id"),
        conversation_id=data.get("conversation_id"),
        notes=data.get("notes"),
    )

    return appointment
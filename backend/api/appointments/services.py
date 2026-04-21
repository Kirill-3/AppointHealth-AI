from .models import Appointment
from calendar_integration.push_appointments import push_all_appointments
from clinic_info.emails.email_services import send_automation_email


ALLOWED_STATUSES = {
    "cancelled",
    "rearranged",
    "going ahead",
    "no show",
    "completed"
}

IMMUTABLE_STATUSES = {"cancelled", "completed"}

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
    print(f"Created appointment with ID: {appointment.appointment_id} and status: {appointment.appointment_status}")
    
    # Call command to update calendar
    push_all_appointments()

    send_automation_email(appointment, "booked_appointment")
    return appointment

def get_appointment_or_raise(appointment_id):
    try:
        return Appointment.objects.get(appointment_id=appointment_id)
    except Appointment.DoesNotExist as exc:
        raise ValueError("Appointment not found") from exc


def reschedule_appointment(data):
    appointment = get_appointment_or_raise(data["appointment_id"])

    if appointment.appointment_status in IMMUTABLE_STATUSES:
        raise ValueError(
            f"Appointment cannot be rescheduled from status '{appointment.appointment_status}'"
        )
    
    update_fields = ["appointment_datetime", "appointment_status"]

    appointment.appointment_datetime = data["appointment_datetime"]
    appointment.appointment_status = "rearranged"

    if "notes" in data:
        appointment.notes = data.get("notes")
        update_fields.append("notes")

    appointment.save(update_fields=update_fields)

    send_automation_email(appointment, "rescheduled_appointment")
    return appointment


def cancel_appointment(data):
    appointment = get_appointment_or_raise(data["appointment_id"])

    if appointment.appointment_status == "cancelled":
        raise ValueError("Appointment is already cancelled")

    if appointment.appointment_status == "completed":
        raise ValueError("Completed appointments cannot be cancelled")
    
    update_fields = ["appointment_status"]

    appointment.appointment_status = "cancelled"

    if "notes" in data:
        appointment.notes = data.get("notes")
        update_fields.append("notes")

    appointment.save(update_fields=update_fields)

    send_automation_email(appointment, "cancelled_appointment")
    return appointment

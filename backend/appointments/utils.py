from .models import Appointment


def is_time_conflict(staff, start_time, end_time):
    return Appointment.objects.filter(
        staff=staff,
        start_time__lt=end_time,
        end_time__gt=start_time,
        status="booked"
    ).exists()
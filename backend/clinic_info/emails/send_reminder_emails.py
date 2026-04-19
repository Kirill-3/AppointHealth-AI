from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from api.appointments.models import Appointment
from backend.clinic_info.emails.email_services import send_automation_email


class Command(BaseCommand):
    help = "Send 24-hour and 1-hour reminder emails for upcoming appointments"

    def handle(self, *args, **options):
        # Current time used to calculate reminder windows
        now = timezone.now()

        # Time windows used to determine which appointments need reminders. Windows are slightly wider to account for scheduling delays
        reminder_24h_start = now + timedelta(hours=23, minutes=55)
        reminder_24h_end = now + timedelta(hours=24, minute=5)

        reminder_1h_start = now + timedelta(minutes=55)
        reminder_1h_end = now + timedelta(hours=1, minutes=5)

        # Only active appointments should receive reminders
        active_statuses = ["going ahead", "rearranged"]

        # Find appointments that fall within the reminder windows
        appointments_24h = Appointment.objects.filter(
            appointment_status__in=active_statuses,
            appointment_datetime__gte=reminder_24h_start,
            appointment_datetime__lte=reminder_24h_end,
        )

        appointments_1h = Appointment.objects.filter(
            appointment_status__in=active_statuses,
            appointment_datetime__gte=reminder_1h_start,
            appointment_datetime__lte=reminder_1h_end,
        )

        sent_count = 0

        for appointment in appointments_24h:
            result = send_automation_email(appointment, "reminder_24h")
            if result and result.status == "sent":
                sent_count += 1
                self.stdout.write(
                    self.style.SUCCESS(
                        f"24h reminder sent for appointment {appointment.appointment_id}"
                    )
                )

        for appointment in appointments_1h:
            result = send_automation_email(appointment, "reminder_1h")
            if result and result.status == "sent":
                sent_count += 1
                self.stdout.write(
                    self.style.SUCCESS(
                        f"1h reminder sent for appointment {appointment.appointment_id}"
                    )
                )

        self.stdout.write(
            self.style.SUCCESS(f"Reminder run complete. Emails sent: {sent_count}")
        )
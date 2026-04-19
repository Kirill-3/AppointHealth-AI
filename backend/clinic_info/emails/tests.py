from unittest.mock import patch, MagicMock

from django.core.management import call_command
from django.test import SimpleTestCase

from clinic_info.emails.email_services import render_text, build_context, send_automation_email


class AutomationEmailRenderTests(SimpleTestCase):
    # Verifies that dynamic placeholders are correctly replaced with real data before sending.
    def test_render_text_replaces_placeholders(self):
        template = "Hi {patient_name}, your appointment is on {appointment_date}."
        context = {
            "patient_name": "James Smith",
            "appointment_date": "20 April 2026",
        }

        rendered = render_text(template, context)

        self.assertEqual(
            rendered,
            "Hi James Smith, your appointment is on 20 April 2026."
        )


class AutomationEmailServiceTests(SimpleTestCase):
    # This test simulates a normal booking scenario and checks that an email is actually sent when all required data is present.
    @patch("clinic_info.emails.email_services.send_mail")
    @patch("clinic_info.emails.email_services.create_email_log")
    @patch("clinic_info.emails.email_services.email_already_sent")
    @patch("clinic_info.emails.email_services.get_email_template")
    @patch("clinic_info.emails.email_services.build_context")
    def test_send_automation_email_sends_booking_email(
        self,
        build_context_mock,
        get_email_template_mock,
        already_sent_mock,
        create_email_log_mock,
        send_mail_mock,
    ):
        appointment = MagicMock()
        appointment.appointment_id = "appt-1"
        appointment.clinic_id = "clinic-1"
        appointment.customer_id = "cust-1"

        template = MagicMock()
        template.template_key = "booked_appointment"
        template.subject = "Booked for {patient_name}"
        template.body = "Hi {patient_name}"

        already_sent_mock.return_value = False
        get_email_template_mock.return_value = template
        build_context_mock.return_value = {
            "patient_name": "James Smith",
            "customer_email": "james@example.com",
        }

        log = MagicMock()
        log.status = "sent"
        create_email_log_mock.return_value = log

        result = send_automation_email(appointment, "booked_appointment")

        send_mail_mock.assert_called_once()
        self.assertEqual(result.status, "sent")
    

    # This ensures duplicate emails are not sent for the same appointment.
    @patch("clinic_info.emails.email_services.email_already_sent")
    def test_send_automation_email_skips_duplicate(self, already_sent_mock):
        appointment = MagicMock()
        appointment.appointment_id = "appt-1"

        already_sent_mock.return_value = True

        result = send_automation_email(appointment, "reminder_1h")

        self.assertIsNone(result)


    # This checks that the system handles missing customer email safely by logging a failure instead of crashing or attempting to send.
    @patch("clinic_info.emails.email_services.create_email_log")
    @patch("clinic_info.emails.email_services.email_already_sent")
    @patch("clinic_info.emails.email_services.get_email_template")
    @patch("clinic_info.emails.email_services.build_context")
    def test_send_automation_email_fails_when_customer_email_missing(
        self,
        build_context_mock,
        get_email_template_mock,
        already_sent_mock,
        create_email_log_mock,
    ):
        appointment = MagicMock()
        appointment.appointment_id = "appt-1"
        appointment.clinic_id = "clinic-1"
        appointment.customer_id = "cust-1"

        template = MagicMock()
        template.template_key = "reminder_1h"
        template.subject = "Reminder"
        template.body = "Body"

        already_sent_mock.return_value = False
        get_email_template_mock.return_value = template
        build_context_mock.return_value = {
            "patient_name": "James Smith",
            "customer_email": "",
        }

        log = MagicMock()
        log.status = "failed"
        create_email_log_mock.return_value = log

        result = send_automation_email(appointment, "reminder_1h")

        self.assertEqual(result.status, "failed")

# This simulates the scheduled reminder job and checks that matching appointments trigger reminder emails correctly.
class ReminderCommandTests(SimpleTestCase):
    @patch("clinic_info.management.commands.send_reminder_emails.send_automation_email")
    @patch("clinic_info.management.commands.send_reminder_emails.Appointment")
    def test_reminder_command_sends_for_matching_appointments(
        self,
        appointment_mock,
        send_mock,
    ):
        appt = MagicMock()
        appt.appointment_id = "appt-1"

        result = MagicMock()
        result.status = "sent"
        send_mock.return_value = result

        queryset_mock = MagicMock()
        queryset_mock.__iter__.return_value = [appt]
        queryset_mock.count.return_value = 1

        appointment_mock.objects.filter.return_value = queryset_mock

        call_command("send_reminder_emails")

        self.assertTrue(send_mock.called)

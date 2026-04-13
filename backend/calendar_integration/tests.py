from unittest.mock import patch
from django.test import SimpleTestCase
import datetime

from calendar_integration import push_appointments as sync


class BuildEventTests(SimpleTestCase):
    def test_build_event_output(self):
        row = (
            1,
            datetime.datetime(2026, 1, 1, 10, 0),
            "notes",
            "John Doe",
            "john@email.com",
            "Cleaning",
            datetime.timedelta(minutes=30),
            "Dr Smith",
            "Street",
            "City",
            "PC1",
            "UK",
        )

        event = sync.build_event(row)

        self.assertEqual(event["summary"], "Cleaning - John Doe")
        self.assertEqual(event["location"], "Street, City, PC1, UK")
        self.assertEqual(event["attendees"][0]["email"], "john@email.com")


class PushAppointmentsTests(SimpleTestCase):

    @patch("calendar_integration.push_appointments.create_event")
    @patch("calendar_integration.push_appointments.mark_as_pushed")
    @patch("calendar_integration.push_appointments.fetch_appointments")
    def test_push_success(self, fetch_mock, mark_mock, create_mock):

        fetch_mock.return_value = [
            (
                1,
                datetime.datetime(2026, 1, 1, 10, 0),
                "notes",
                "John Doe",
                "john@email.com",
                "Cleaning",
                datetime.timedelta(minutes=30),
                "Dr Smith",
                "Street",
                "City",
                "PC1",
                "UK",
            )
        ]

        sync.push_all_appointments()

        create_mock.assert_called_once()
        mark_mock.assert_called_once()
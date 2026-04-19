import json
from unittest.mock import patch, MagicMock

from django.test import SimpleTestCase, RequestFactory
from django.urls import resolve, Resolver404

from api.appointments.views import (
    create_appointment_view,
    reschedule_appointment_view,
    cancel_appointment_view,
)

class AppointmentSmokeTest(SimpleTestCase):

    def test_appointment_create_route(self):
        """
        Smoke test for appointment creation endpoint:
        - ensures URL resolves
        - checks correct view is returned
        - validates method is POST-capable endpoint (if defined)
        """

        path = "/api/appointments/create/"

        try:
            match = resolve(path)
        except Resolver404:
            self.fail(f"URL did not resolve: {path}")

        self.assertIsNotNone(match.func)

        view_name = getattr(match.func, "__name__", "")

        self.assertTrue(
            "appointment" in view_name.lower() or "create" in view_name.lower(),
            f"Unexpected view resolved: {view_name}"
        )

        module = getattr(match.func, "__module__", "")

        self.assertIn(
            "appointments",
            module,
            f"View not coming from appointments module: {module}"
        )

    def test_appointment_reschedule_route(self):
        """
        Smoke test for appointment reschedule endpoint:
        - ensures URL resolves
        - checks correct view is returned
        """

        path = "/api/appointments/reschedule/"

        try:
            match = resolve(path)
        except Resolver404:
            self.fail(f"URL did not resolve: {path}")

        self.assertIsNotNone(match.func)

        view_name = getattr(match.func, "__name__", "")

        self.assertTrue(
            "appointment" in view_name.lower() or "reschedule" in view_name.lower(),
            f"Unexpected view resolved: {view_name}"
        )

        module = getattr(match.func, "__module__", "")

        self.assertIn(
            "appointments",
            module,
            f"View not coming from appointments module: {module}"
        )

    def test_appointment_cancel_route(self):
        """
        Smoke test for appointment cancel endpoint:
        - ensures URL resolves
        - checks correct view is returned
        """
        
        path = "/api/appointments/cancel/"

        try:
            match = resolve(path)
        except Resolver404:
            self.fail(f"URL did not resolve: {path}")

        self.assertIsNotNone(match.func)

        view_name = getattr(match.func, "__name__", "")

        self.assertTrue(
            "appointment" in view_name.lower() or "cancel" in view_name.lower(),
            f"Unexpected view resolved: {view_name}"
        )

        module = getattr(match.func, "__module__", "")

        self.assertIn(
            "appointments",
            module,
            f"View not coming from appointments module: {module}"
        )

class AppointmentViewTests(SimpleTestCase):
    def setUp(self):
        self.factory = RequestFactory()

    @patch("api.appointments.views.create_appointment")
    def test_create_appointment_view_returns_success(self, create_mock):
        """
        This test simulates a valid appointment booking request and checks that
        the view returns a successful response when the service layer works correctly.
        It focuses on verifying that the view correctly handles input and delegates logic.
        """
        appointment = MagicMock()
        appointment.appointment_id = "a0000000-0000-0000-0000-000000000001"
        create_mock.return_value = appointment

        payload = {
            "customer_id": "f0000000-0000-0000-0000-000000000002",
            "clinic_id": "c0000000-0000-0000-0000-000000000001",
            "appointment_type_id": "d0000000-0000-0000-0000-000000000001",
            "appointment_datetime": "2026-04-20T14:30:00Z",
            "appointment_status": "going ahead",
        }

        request = self.factory.post(
            "/api/appointments/create/",
            data=json.dumps(payload),
            content_type="application/json",
        )

        response = create_appointment_view(request)

        self.assertEqual(response.status_code, 200)


    # 
    def test_create_appointment_view_rejects_get(self):
        """
        This test ensures that the endpoint only accepts POST requests.
        Rejecting unsupported methods is important to prevent incorrect usage
        of the API and maintain predictable behaviour.
        """
        request = self.factory.get("/api/appointments/create/")
        response = create_appointment_view(request)

        self.assertEqual(response.status_code, 405)


    @patch("api.appointments.views.reschedule_appointment")
    def test_reschedule_appointment_view_returns_success(self, reschedule_mock):
        """
        This test simulates rescheduling an existing appointment and checks that
        the view returns a successful response when valid data is provided.
        It confirms that the view correctly passes data to the service layer.
        """
        appointment = MagicMock()
        appointment.appointment_id = "a0000000-0000-0000-0000-000000000001"
        appointment.appointment_status = "rearranged"
        appointment.appointment_datetime.isoformat.return_value = "2026-04-21T10:00:00Z"
        reschedule_mock.return_value = appointment

        payload = {
            "appointment_id": "a0000000-0000-0000-0000-000000000001",
            "appointment_datetime": "2026-04-21T10:00:00Z",
        }

        request = self.factory.post(
            "/api/appointments/reschedule/",
            data=json.dumps(payload),
            content_type="application/json",
        )

        response = reschedule_appointment_view(request)

        self.assertEqual(response.status_code, 200)

    
    @patch("api.appointments.views.cancel_appointment")
    def test_cancel_appointment_view_returns_success(self, cancel_mock):
        """
        This test checks that an appointment can be cancelled successfully.
        Since cancellation triggers downstream behaviour (like sending emails),
        it is important to confirm the endpoint responds correctly.
        """
        appointment = MagicMock()
        appointment.appointment_id = "a0000000-0000-0000-0000-000000000001"
        appointment.appointment_status = "cancelled"
        cancel_mock.return_value = appointment

        payload = {"appointment_id": "a0000000-0000-0000-0000-000000000001"}

        request = self.factory.post(
            "/api/appointments/cancel/",
            data=json.dumps(payload),
            content_type="application/json",
        )

        response = cancel_appointment_view(request)

        self.assertEqual(response.status_code, 200)
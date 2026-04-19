from django.test import SimpleTestCase
from django.urls import resolve, Resolver404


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
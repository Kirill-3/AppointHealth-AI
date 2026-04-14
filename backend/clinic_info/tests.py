"""
Tests for the clinic_info API.

Fixed version:
- fully mocks ORM correctly
- avoids UUID parsing errors
- uses MagicMock instead of SimpleNamespace where save() is needed
"""

from unittest.mock import patch, MagicMock
from django.test import SimpleTestCase
from django.urls import resolve
from rest_framework import status
from rest_framework.test import APIRequestFactory

from clinic_info import views

class ClinicInfoURLTests(SimpleTestCase):
    def test_urls_resolve(self):
        self.assertEqual(
            resolve("/api/clinic-info/clinics/").func.view_class,
            views.ClinicListView,
        )

        self.assertEqual(
            resolve("/api/clinic-info/details/").func.view_class,
            views.ClinicDetailView,
        )

        self.assertEqual(
            resolve("/api/clinic-info/update/").func.view_class,
            views.UpdateClinicDetailView,
        )


class ClinicListViewTests(SimpleTestCase):
    @patch("clinic_info.views.Clinic")
    def test_clinic_list_returns_data(self, ClinicMock):
        factory = APIRequestFactory()

        ClinicMock.objects.all.return_value = [
            MagicMock(clinic_id="1", clinic_name="Alpha Clinic"),
            MagicMock(clinic_id="2", clinic_name="Beta Clinic"),
        ]

        req = factory.get("/api/clinic-info/clinics/")
        resp = views.ClinicListView.as_view()(req)

        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 2)
        self.assertEqual(resp.data[0]["clinic_name"], "Alpha Clinic")


class ClinicDetailByIdTests(SimpleTestCase):
    @patch("clinic_info.views.ClinicDetailSerializer")
    @patch("clinic_info.views.ClinicDetail")
    @patch("clinic_info.views.Clinic")
    def test_clinic_detail_success(self, ClinicMock, DetailMock, SerializerMock):
        factory = APIRequestFactory()

        clinic = MagicMock()
        detail = MagicMock()

        ClinicMock.objects.get.return_value = clinic
        DetailMock.objects.get.return_value = detail

        serializer_instance = MagicMock()
        serializer_instance.data = {"clinic_name": "Test Clinic"}
        SerializerMock.return_value = serializer_instance

        req = factory.get("/api/clinic-info/clinics/123/")
        resp = views.ClinicDetailByIdView.as_view()(req, clinic_id="123")

        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.data["clinic_name"], "Test Clinic")

class UpdateClinicDetailTests(SimpleTestCase):
    @patch("clinic_info.views.ClinicDetailUpdateSerializer")
    @patch("clinic_info.views.ClinicDetail")
    @patch("clinic_info.views.Clinic")
    def test_update_success(self, ClinicMock, DetailMock, SerializerMock):
        factory = APIRequestFactory()

        clinic = MagicMock()
        detail = MagicMock()

        ClinicMock.objects.get.return_value = clinic
        DetailMock.objects.get.return_value = detail

        serializer_instance = MagicMock()
        serializer_instance.is_valid.return_value = True
        serializer_instance.save.return_value = None
        SerializerMock.return_value = serializer_instance

        req = factory.post(
            "/api/clinic-info/update/",
            {
                "clinic_id": "123",
                "clinic_name": "New Name",
                "phone": "12345",
            },
            format="json",
        )

        resp = views.UpdateClinicDetailView.as_view()(req)

        self.assertEqual(resp.status_code, 200)
        self.assertIn("message", resp.data)

    def test_update_missing_clinic_id(self):
        factory = APIRequestFactory()

        req = factory.post("/api/clinic-info/update/", {}, format="json")
        resp = views.UpdateClinicDetailView.as_view()(req)

        self.assertEqual(resp.status_code, 400)
        self.assertIn("error", resp.data)


class ClinicOwnerHelperTests(SimpleTestCase):
    def test_missing_staff_session(self):
        class FakeRequest:
            session = {}

        clinic_id, err = views.get_clinic_owner(FakeRequest())

        self.assertIsNone(clinic_id)
        self.assertIsNotNone(err)

    def test_missing_clinic_session(self):
        class FakeRequest:
            session = {"staff_id": "123"}

        clinic_id, err = views.get_clinic_owner(FakeRequest())

        self.assertIsNone(clinic_id)
        self.assertIsNotNone(err)
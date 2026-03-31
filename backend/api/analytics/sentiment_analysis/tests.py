"""
Tests for the sentiment analytics API.

Focus:
- URL routing exists and resolves
- Validation behavior for query params
- Empty-data behavior (no messages) returns stable payload
- Sender filtering is applied
- Refresh endpoint is POST-only

We mock:
- require_clinic_staff (auth/clinic resolution)
- Message queryset chain
- HuggingFace pipeline (to avoid model loading)
"""

from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import Mock, patch

from django.test import SimpleTestCase
from django.urls import resolve
from rest_framework import status
from rest_framework.test import APIRequestFactory
from unittest.mock import MagicMock

from api.analytics.sentiment_analysis import views


class SentimentAnalyticsURLsTests(SimpleTestCase):
    def test_urls_resolve(self):
        match = resolve("/api/analytics/sentiment/")
        self.assertEqual(match.func, views.sentiment_analytics)

        match = resolve("/api/analytics/sentiment/refresh/")
        self.assertEqual(match.func, views.refresh_sentiment_analytics)


class SentimentAnalyticsViewsTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()

    def _mock_staff_ok(self):
        return (SimpleNamespace(id=1), 123, None)

    def _mock_qs_with_messages(self, messages):
        """
        Build a fake queryset object that supports:
        .select_related(...).filter(...).order_by(...).__getitem__(slice)
        and records calls to filter(sender=...).
        """
        qs = MagicMock(name="MessageQuerySet") 
        qs.select_related.return_value = qs
        qs.filter.return_value = qs
        qs.order_by.return_value = qs

        qs.__getitem__.return_value = messages 
        return qs

    @patch("api.analytics.sentiment_analysis.views.require_clinic_staff")
    @patch("api.analytics.sentiment_analysis.views.Message")
    def test_returns_base_payload_when_no_messages(self, MessageMock, require_staff):
        require_staff.return_value = self._mock_staff_ok()

        qs = self._mock_qs_with_messages([])
        MessageMock.objects.select_related.return_value = qs

        req = self.factory.get("/api/analytics/sentiment/?days=14&sender=customer&max_messages=10")
        resp = views.sentiment_analytics(req)

        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertIn("meta", resp.data)
        self.assertEqual(resp.data["distribution"], {"positive": 0, "neutral": 0, "negative": 0})
        self.assertEqual(resp.data["sentiment_over_time"], [])
        self.assertEqual(resp.data["sentiment_by_status"], [])
        self.assertEqual(resp.data["most_negative"], [])
        self.assertEqual(resp.data["most_positive"], [])
        self.assertEqual(resp.data["meta"]["conversation_count"], 0)

    @patch("api.analytics.sentiment_analysis.views.require_clinic_staff")
    def test_days_validation(self, require_staff):
        require_staff.return_value = self._mock_staff_ok()

        req = self.factory.get("/api/analytics/sentiment/?days=abc")
        resp = views.sentiment_analytics(req)

        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("error", resp.data)

    @patch("api.analytics.sentiment_analysis.views.require_clinic_staff")
    def test_sender_validation(self, require_staff):
        require_staff.return_value = self._mock_staff_ok()

        req = self.factory.get("/api/analytics/sentiment/?sender=not-a-sender")
        resp = views.sentiment_analytics(req)

        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("error", resp.data)

    @patch("api.analytics.sentiment_analysis.views.require_clinic_staff")
    def test_max_messages_validation(self, require_staff):
        require_staff.return_value = self._mock_staff_ok()

        req = self.factory.get("/api/analytics/sentiment/?max_messages=oops")
        resp = views.sentiment_analytics(req)

        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("error", resp.data)

    @patch("api.analytics.sentiment_analysis.views.require_clinic_staff")
    @patch("api.analytics.sentiment_analysis.views.Message")
    def test_sender_filter_applied_when_not_all(self, MessageMock, require_staff):
        require_staff.return_value = self._mock_staff_ok()

        qs = self._mock_qs_with_messages([])
        MessageMock.objects.select_related.return_value = qs

        req = self.factory.get("/api/analytics/sentiment/?sender=staff")
        resp = views.sentiment_analytics(req)

        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        sender_filter_calls = [c for c in qs.filter.call_args_list if c.kwargs.get("sender") == "staff"]
        self.assertTrue(sender_filter_calls)

    @patch("api.analytics.sentiment_analysis.views.require_clinic_staff")
    @patch("api.analytics.sentiment_analysis.views.Message")
    def test_sender_filter_not_applied_when_all(self, MessageMock, require_staff):
        require_staff.return_value = self._mock_staff_ok()

        qs = self._mock_qs_with_messages([])
        MessageMock.objects.select_related.return_value = qs

        req = self.factory.get("/api/analytics/sentiment/?sender=all")
        resp = views.sentiment_analytics(req)

        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        sender_filter_calls = [c for c in qs.filter.call_args_list if "sender" in c.kwargs]
        self.assertFalse(sender_filter_calls)

    @patch("api.analytics.sentiment_analysis.views.require_clinic_staff")
    @patch("api.analytics.sentiment_analysis.views.get_pipeline")
    @patch("api.analytics.sentiment_analysis.views.Message")
    def test_happy_path_small_payload_shape(self, MessageMock, get_pipeline, require_staff):
        require_staff.return_value = self._mock_staff_ok()

        conv = SimpleNamespace(
            conversation_id="c1",
            status="active",
            last_message_datetime=None,
            customer=SimpleNamespace(customer_name="Alice"),
        )
        m1 = SimpleNamespace(message_text="hi", message_timestamp=SimpleNamespace(date=lambda: SimpleNamespace(isoformat=lambda: "2026-03-28")), conversation=conv)
        m2 = SimpleNamespace(message_text="ok", message_timestamp=SimpleNamespace(date=lambda: SimpleNamespace(isoformat=lambda: "2026-03-28")), conversation=conv)

        qs = self._mock_qs_with_messages([m1, m2])
        MessageMock.objects.select_related.return_value = qs

        nlp = Mock()
        nlp.return_value = [{"label": "positive"}, {"label": "negative"}]
        get_pipeline.return_value = nlp

        req = self.factory.get("/api/analytics/sentiment/?days=14&sender=customer&max_messages=10")
        resp = views.sentiment_analytics(req)

        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(resp.data["distribution"]["positive"], 1)
        self.assertEqual(resp.data["distribution"]["negative"], 1)
        self.assertIn("sentiment_over_time", resp.data)
        self.assertIn("sentiment_by_status", resp.data)
        self.assertIn("most_negative", resp.data)
        self.assertIn("most_positive", resp.data)

    def test_refresh_is_post_only(self):
        req = self.factory.get("/api/analytics/sentiment/refresh/")
        resp = views.refresh_sentiment_analytics(req)
        self.assertEqual(resp.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)
from types import SimpleNamespace
from unittest.mock import MagicMock, patch
from django.test import SimpleTestCase
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIRequestFactory
from .views import conversations

class ConversationViewsSimpleTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()

    def _mock_staff_ok(self):
        return (SimpleNamespace(id=1), 1, None)

    def _mock_queryset(self, return_list):
        qs = MagicMock(name="QuerySetMock")
        qs.select_related.return_value = qs
        qs.filter.return_value = qs
        qs.annotate.return_value = qs
        qs.order_by.return_value = qs
        qs.__iter__.return_value = iter(return_list)
        return qs

    @patch("api.conversations.views.conversations.require_clinic_staff")
    @patch("api.conversations.views.conversations.Conversation")
    def test_get_conversations_success(self, ConversationMock, require_staff_mock):
        require_staff_mock.return_value = self._mock_staff_ok()

        # Create fake customer and conversation
        fake_customer = SimpleNamespace(pk=1, customer_name="John Doe")
        fake_conv = SimpleNamespace(
            pk=1,
            conversation_id=1,
            customer=fake_customer,
            clinic_id=1,
            start_datetime=timezone.now(),
            end_datetime=None,
            last_message_datetime=timezone.now(),
            status="active",
            ai_enabled=True,
            follow_up_message_sent=False,
            lead=None,
            contact_platform_id=None,
            last_message_snippet="I need an appointment.",
            save=MagicMock()
        )

        # Apply mock queryset
        qs = self._mock_queryset([fake_conv])
        ConversationMock.objects.select_related.return_value = qs

        req = self.factory.get("/api/conversations/")
        resp = conversations.get_conversations(req)

        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 1)
        self.assertEqual(resp.data[0]['status'], "active")
        self.assertEqual(resp.data[0]['customer_name'], "John Doe")

    @patch("api.conversations.views.conversations.require_clinic_staff")
    @patch("api.conversations.views.conversations.Conversation")
    @patch("api.conversations.views.conversations.Message")
    @patch("api.conversations.views.conversations.threading.Thread")
    def test_send_conversation_message_triggers_ai(
        self, ThreadMock, MessageMock, ConversationMock, require_staff_mock):
        require_staff_mock.return_value = self._mock_staff_ok()

        # Fake the conversation and customer
        fake_customer = SimpleNamespace(pk=1, customer_name="John Doe")
        fake_conv = SimpleNamespace(
            pk=1,
            conversation_id=1,
            customer=fake_customer,
            clinic_id=1,
            start_datetime=timezone.now(),
            end_datetime=None,
            last_message_datetime=timezone.now(),
            status="active",
            ai_enabled=True,
            follow_up_message_sent=True,
            lead=None,
            contact_platform_id=None,
            save=MagicMock()
        )
        ConversationMock.objects.get.return_value = fake_conv

        # Create fake message
        fake_msg = SimpleNamespace(
            pk=1,
            conversation=fake_conv,
            message_id=1,
            message_text="Help me",
            sender="customer",
            message_timestamp=timezone.now()
        )
        MessageMock.objects.create.return_value = fake_msg

        req = self.factory.post(
            "/api/conversations/1/send-message/",
            {"message_text": "Help me", "sender": "customer"},
            format="json"
        )
        req.user = SimpleNamespace(is_authenticated=True, is_active=True, pk=1)
        resp = conversations.send_conversation_message(req, conversation_id=1)

        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(resp.data['message']['message_text'], "Help me")
        
        # Check the sender was a customer and ai is enabled
        ThreadMock.assert_called_once()
        kwargs = ThreadMock.call_args.kwargs
        self.assertEqual(kwargs['target'].__name__, 'ai_reply_handler')

    @patch("api.conversations.views.conversations.get_ai_response")
    @patch("api.conversations.views.conversations.Message")
    def test_ai_reply_handler_logic(self, MessageMock, get_ai_mock):
        get_ai_mock.return_value = "The AI is here to help."

        # Fake the conversation
        fake_conv = SimpleNamespace(
            save=MagicMock()
        )

        conversations.ai_reply_handler(fake_conv, "I have a question.")

        MessageMock.objects.create.assert_called_once()
        create_kwargs = MessageMock.objects.create.call_args.kwargs
        self.assertEqual(create_kwargs['message_text'], "The AI is here to help.")
        self.assertEqual(create_kwargs['sender'], "ai")
        self.assertEqual(create_kwargs['conversation'], fake_conv)

        fake_conv.save.assert_called_once()
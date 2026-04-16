from django.test import SimpleTestCase
from unittest.mock import patch, MagicMock
import requests
from ai.service import get_ai_response

class AIServiceTests(SimpleTestCase):

    @patch('ai.service.requests.post')
    def test_get_ai_response_success(self, mock_post):
        mock_response = MagicMock()
        mock_response.json.return_value = {"response": "When would you like to book your appointment?"}
        mock_response.raise_for_status = MagicMock()
        mock_post.return_value = mock_response

        result = get_ai_response("test customer message")

        self.assertEqual(result, "When would you like to book your appointment?")
        mock_post.assert_called_once()

    @patch('ai.service.requests.post')
    def test_get_ai_response_handles_errors(self, mock_post):
        mock_post.side_effect = requests.exceptions.RequestException("Timeout")

        result = get_ai_response("test customer message")
        self.assertIsNone(result)

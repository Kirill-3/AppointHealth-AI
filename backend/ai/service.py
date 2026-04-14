import requests
import logging

AI_SERVER_URL = "http://10.254.32.59:8081"

def get_ai_response(input_text):
# Sends a message request to the AI server and returns the response
    try:
        payload = {"text": input_text}

        response = requests.post(f"{AI_SERVER_URL}/generate", json=payload, timeout=120)
        
        response.raise_for_status()
        data = response.json()
        return data.get("response") or data.get("text") or data.get("generated_text") or "Sorry, I couldn't generate a response."

    except requests.exceptions.RequestException as e:
        logging.error(f"AI API Error: {e}")
        return None
import requests
import logging
import re

AI_SERVER_URL = "http://10.254.32.59:8081"

def get_ai_response(input_text, customer_id):
# Sends a message request to the AI server and returns the response
# Customer Number not sent to the AI, this is used for booking the appointment later
    try:
        payload = {"text": input_text}

        response = requests.post(f"{AI_SERVER_URL}/generate", json=payload, timeout=120)
        
        response.raise_for_status()
        ai_response = response.json()

        ai_message = check_for_appointment_request(ai_response, customer_id)  # Check for appointment request in the AI response and remove from text if found
        return ai_message.get("response") or ai_message.get("text") or ai_response.get("generated_text") or "Sorry, I couldn't generate a response."

    except requests.exceptions.RequestException as e:
        logging.error(f"AI API Error: {e}")
        return None

def handle_simulated_ai_response(mock_ai_text, customer_id):
    print(f"def handle_simulated_ai_response - Simulated AI response for customer {customer_id}: {mock_ai_text}", flush=True)
    ai_message = check_for_appointment_request(mock_ai_text, customer_id)
    # No need to return a message as the simulated AI message has already been sent.
    pass

def check_for_appointment_request(ai_response, customer_id):
    print(f"def check_for_appointment_request - Checking AI response for appointment request: {ai_response}", flush=True)
    # Checks for keyword at end of AI response
    # [Keyword: Date, Time, Location] should be found if there is a request with details
    request = re.search(r'\[(?i)(Booking|Reschedule|Cancel):\s*(.*?)\]', ai_response)
    print(f"def check_for_appointment_request - Regex search result: {request}", flush=True)

    if request:
        #remove the request from the AI response if found
        message_for_customer = ai_response.replace(request.group(0), "").strip()

        # Extract action and details from the request
        action = request.group(1).upper()
        details = request.group(2).strip()

        # ["Date", "Time", "Location"]
        details_list = [item.strip() for item in details.split(',')]
        request_date = details_list[0]
        request_time = details_list[1]
        request_datetime = f"{request_date} {request_time}"

        if len(details_list) >= 3: # Add location if provided
            request_location = details_list[2]
        else:
            request_location = None
        
        print(f"Appointment request detected - Action: {action}, Date: {request_date}, Time: {request_time}, Location: {request_location}", flush=True)
        manage_appointment_request(action, customer_id, request_datetime, request_location)
        return message_for_customer

    return ai_response

def manage_appointment_request(request_type, customer_number, request_datetime, request_location=None):
     # if action == "BOOKING":
        #     # Handle booking logic
        #     print("Booking request received with details:", flush=True)
        #     print(f"Date: {request_date}", flush=True)
        #     print(f"Time: {request_time}", flush=True)
        #     print(f"Location: {request_location}", flush=True)
        #     # Call booking function
        #     pass
        # elif action == "RESCHEDULE":
        #     # Handle rescheduling logic
        #     pass
        # elif action == "CANCEL":
        #     # Handle cancellation logic
        #     pass
        # else:
        #     # Return just the AI message
        #     return message_for_customer



    pass



import requests
import logging
import re

AI_SERVER_URL = "http://10.254.32.59:8081"

def get_ai_response(input_text, conversation):
# Sends a message request to the AI server and returns the response
# Customer Number not sent to the AI, this is used for booking the appointment later
    try:
        payload = {"text": input_text}

        response = requests.post(f"{AI_SERVER_URL}/generate", json=payload, timeout=120)
        
        response.raise_for_status()
        ai_response_dictionary = response.json()

        # Get AI response from dictionary
        ai_message = ai_response_dictionary.get("response") or "Sorry, I couldn't generate a response."
        # Check for request and then remove request from message [Booking: Date, Time, Location].....
        clean_ai_message = check_for_appointment_request(ai_message, conversation)  # Check for appointment request in the AI response and remove from text if found

        return clean_ai_message

    except requests.exceptions.RequestException as e:
        logging.error(f"AI API Error: {e}")
        return None

def handle_simulated_ai_response(mock_ai_text, conversation):
    """
    Handles a simulated AI response for testing purposes. 
    Is called form conversations.py in send_conversation_message when sender is AI but AI hasn't been triggered 
    (AI only triggered when customer sends message)
    """
    check_for_appointment_request(mock_ai_text, conversation)
    # No need to return a message as the simulated AI message has already been sent.
    pass

def check_for_appointment_request(ai_response, conversation):
    """
    Checks the AI response for any appointment requests and calls manage_appointment_requests() if any found.
    The AI response can contain a request in the format: [Booking: Date, Time, Location], [Reschedule: Date, Time], [Cancel: Date, Time]
    Location is optional for reschedule and cancel, as appointment already exists, but can exist if customer wants to change location.
    """

    request = re.search(r'\[(?i)(Booking|Reschedule|Cancel):\s*(.*?)\]', ai_response)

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
        manage_appointment_request(action, conversation, request_datetime, request_location)
        return message_for_customer
    print(f"No appointment request detected in AI response. Request = {request}", flush=True)

    return ai_response

def manage_appointment_request(request_type, conversation, request_datetime, request_location=None):
    """
    Calls revelvent function depending on the request type (Booking, Reschedule, Cancel) and passes the details of the request.
    """

    if request_type == "BOOKING":
        # Handle booking logic
        print("Booking request received with details:", flush=True)
        print(f"Date: {request_datetime}", flush=True)
        print(f"Location: {request_location}", flush=True)
        # Call booking function
        pass
    elif request_type == "RESCHEDULE":
        # Handle rescheduling logic
        pass
    elif request_type == "CANCEL":
        # Handle cancellation logic
        pass
    else:
        # ERROR: Unrecognized request type
        pass

    # No return as message is sent after function is called

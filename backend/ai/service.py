import requests
import logging
import re
import dateparser
# from ..api.conversations.models import Message, ConversationEvent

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

        if len(details_list) >= 3: # Add location if provided
            request_location = details_list[2]
        else:
            request_location = None
        
        print(f"Appointment request detected - Action: {action}, Date: {request_date}, Time: {request_time}, Location: {request_location}", flush=True)
        manage_appointment_request(action, conversation, request_date, request_time, request_location)
        return message_for_customer
    print(f"No appointment request detected in AI response. Request = {request}", flush=True)

    return ai_response

def manage_appointment_request(request_type, conversation, request_date, request_time, request_location=None):
    """
    Calls revelvent function depending on the request type (Booking, Reschedule, Cancel) and passes the details of the request.
    """
    # If date is a number (no /-), then add 'th'. Tells dateparser its the day not month or year
    if request_date.isdigit():
        # remove any zero infront
        request_date = int(request_date)
        if request_date in [1, 21, 31]:
            request_date = f"{request_date}st"
        elif request_date in [2, 22]:
            request_date = f"{request_date}nd"
        else:
            request_date = f"{request_date}th"
            # TODO
            # MANUALLY ADD THE MONTH
            #########################
            ######################### 

    # Ensure Time ends in :00 if only hours provided - essential for date parsing later
        # If appointment was not on the hour it would already be HH:MM
        if request_time.isdigit():
            request_time += ":00"

    # Convert 12hr to 24hr format if needed (only before 8am gets converted to 24hr appointment. If already in 24hr time then that would have been purposeful)
    # Needs to be int for operator to work
    time_parts = request_time.split(":")  # Splits "xx:yy" into ["xx", "yy"]
    if int(time_parts[0]) < 8:
        hour = (int(time_parts[0]) + 12) % 24
        request_time = f"{hour}:{time_parts[1]}"


    request_datetime = f"{request_date} {request_time}"

    # Change datetime format to be compatible with the date format used in the database (YYYY-MM-DD HH:MM:SS)
    parsed_datetime = dateparser.parse(request_datetime,
                settings={"PREFER_DATES_FROM": "future",
                          "DATE_ORDER": "DMY"})  # Ensure dateparser prefers future dates when parsing ambiguous dates like "Monday"

    if parsed_datetime:
        request_datetime = parsed_datetime.strftime("%Y-%m-%d %H:%M:%S")

        try:
            if request_type == "BOOKING":
                # Handle booking logic
                print("Booking request received with details:", flush=True)
                print(f"DateTime: {request_datetime}", flush=True)
                print(f"Location: {request_location}", flush=True)
                # Call booking function
                pass
            elif request_type == "RESCHEDULE":
                # Handle rescheduling logic
                pass
            elif request_type == "CANCEL":
                # Handle cancellation logic
                pass
        except Exception as e:
            logging.error(f"Error managing appointment request: {e}")
            # Message.objects.create(
            #     conversation=conversation,
            #     message_timestamp=timezone.now(),
            #     message_text=f"*(System Note: We tried to process your {request_type.lower()}, but something went wrong or that slot is unavailable. A staff member will assist you shortly.)*",
            #     sender='ai'
            # )
    else:
        # Message.objects.create(
        #     conversation=conversation,
        #     message_timestamp=timezone.now(),
        #     message_text="*(System Note: I couldn't quite understand the exact date and time for your appointment. Could you please clarify the time you are looking for?)*",
        #     sender='ai'
        # )
        print(f"Failed to parse datetime from request: {request_datetime}", flush=True)
        pass
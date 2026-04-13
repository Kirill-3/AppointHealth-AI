# import datetime
# from google_calendar import create_event

# def run_test_event():
#     # Hardcoded test appointment (completed one for James Morgan)
#     start_time = datetime.datetime.utcnow() + datetime.timedelta(days=1, hours=10)
#     end_time = start_time + datetime.timedelta(minutes=30)

#     event_data = {
#         "summary": "Completed Appointment: James Morgan",
#         "description": "Patient: James Morgan\nNotes: Lower back pain, first visit completed.",
#         "location": "Cardiff Clinic",
#         "start": {"dateTime": start_time.isoformat(), "timeZone": "UTC"},
#         "end": {"dateTime": end_time.isoformat(), "timeZone": "UTC"},
#         "attendees": [{"email": "james.morgan@example.com"}],
#     }

#     create_event(event_data)

# if __name__ == "__main__":
#     run_test_event()
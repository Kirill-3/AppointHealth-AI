import os
import time
import datetime
from dotenv import load_dotenv
import psycopg2
from .google_calendar import create_event 

load_dotenv()

conn = psycopg2.connect(
    dbname=os.environ.get("DB_NAME"),
    user=os.environ.get("DB_USER"),
    password=os.environ.get("DB_PASSWORD"),
    host=os.environ.get("DB_HOST", "127.0.0.1"),
    port=os.environ.get("DB_PORT", "5432")
)

def fetch_appointments():
    cursor = conn.cursor()
    query = """
    SELECT 
        a.appointment_id,
        a.appointment_datetime,
        a.notes,
        c.customer_name,
        c.customer_email,
        at.service_name,
        at.appointment_length,
        s.staff_name,
        cd.street,
        cd.city,
        cd.postcode,
        cd.country
    FROM appointments a
    JOIN customers c ON a.customer_id = c.customer_id
    JOIN appointment_types at ON a.appointment_type_id = at.appointment_type_id
    LEFT JOIN staff s ON a.staff_id = s.staff_id
    LEFT JOIN clinic_details cd ON a.clinic_id = cd.clinic_id
    WHERE a.appointment_status = 'going ahead' AND a.pushed_to_calendar = FALSE
    """
    cursor.execute(query)
    return cursor.fetchall()


def build_event(row):
    (
        appointment_id,
        appointment_datetime,
        notes,
        customer_name,
        customer_email,
        service_name,
        appointment_length,
        staff_name,
        street,
        city,
        postcode,
        country
    ) = row

    duration = appointment_length.total_seconds() / 60
    end_time = appointment_datetime + datetime.timedelta(minutes=duration)
    location = f"{street}, {city}, {postcode}, {country}"

    return {
        "summary": f"{service_name} - {customer_name}",
        "description": f"""
Patient: {customer_name}
Practitioner: {staff_name}
Notes: {notes}
        """,
        "location": location,
        "start": {
            "dateTime": appointment_datetime.isoformat(),
            "timeZone": "UTC"
        },
        "end": {
            "dateTime": end_time.isoformat(),
            "timeZone": "UTC"
        },
        "attendees": [{"email": customer_email}] if customer_email else []
    }


def mark_as_pushed(appointment_id):
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE appointments SET pushed_to_calendar = TRUE WHERE appointment_id = %s",
        (appointment_id,)
    )
    conn.commit()


def push_all_appointments():
    rows = fetch_appointments()
    print(f"[{datetime.datetime.now()}] Found {len(rows)} new appointment(s) to push.")

    for row in rows:
        event_data = build_event(row)
        try:
            create_event(event_data)
            mark_as_pushed(row[0])
            print(f"[{datetime.datetime.now()}] Pushed appointment {row[0]} to Google Calendar")
        except Exception as e:
            print(f"[{datetime.datetime.now()}] Failed to push appointment {row[0]}: {e}")


if __name__ == "__main__":
    print("Starting automatic appointment sync... Press Ctrl+C to stop.")
    try:
        while True:
            push_all_appointments()
            time.sleep(60) 
    except KeyboardInterrupt:
        print("Stopped appointment sync.")
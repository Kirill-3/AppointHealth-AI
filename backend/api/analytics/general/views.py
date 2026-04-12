"""
Views for general clinic analytics.

Returns KPIs on the clinic's performance and insights.
"""
import psycopg2
from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.http import require_GET
from django.views.decorators.csrf import csrf_exempt


def _get_db():
    db = settings.DATABASES["default"]
    return psycopg2.connect(
        dbname=db["NAME"],
        user=db["USER"],
        password=db.get("PASSWORD", ""),
        host=db.get("HOST", "localhost"),
        port=db.get("PORT", "5432"),
    )


def _require_clinic(request):
    """Extract clinic_id from session; return (clinic_id, error_response)."""
    staff_id = request.session.get("staff_id")
    if not staff_id:
        return None, JsonResponse(
            {"error": "Authentication required."}, status=401
        )
    clinic_id = request.session.get("clinic_id")
    if not clinic_id:
        return None, JsonResponse(
            {"error": "No clinic associated with this account."}, status=403
        )
    return clinic_id, None


@csrf_exempt
@require_GET
def general_stats(request):
    clinic_id, err = _require_clinic(request)
    if err:
        return err

    days_param = request.GET.get("days", "all")
    offset_param = request.GET.get("offset_days", "0")

    if days_param == "all":
        date_filter = None
    else:
        try:
            date_filter = int(days_param)
            if date_filter <= 0:
                return JsonResponse({"error": "Days parameter must be a positive integer or 'all'."}, status=400)
        except ValueError:
            return JsonResponse({"error": "Invalid days parameter."}, status=400)

    try:
        offset_days = int(offset_param)
        if offset_days < 0:
            return JsonResponse({"error": "offset_days must be >= 0."}, status=400)
    except ValueError:
        return JsonResponse({"error": "Invalid offset_days parameter."}, status=400)

    try:
        conn = _get_db()
        with conn.cursor() as cur:
            if date_filter:
                # Window: [now - (offset+days), now - offset)
                appt_date = """
                  AND a.appointment_datetime >= NOW() - make_interval(days => %s)
                  AND a.appointment_datetime <  NOW() - make_interval(days => %s)
                """
                conv_date = """
                  AND start_datetime >= NOW() - make_interval(days => %s)
                  AND start_datetime <  NOW() - make_interval(days => %s)
                """
                msg_date = """
                  AND m.message_timestamp >= NOW() - make_interval(days => %s)
                  AND m.message_timestamp <  NOW() - make_interval(days => %s)
                """

                start_days = offset_days + date_filter
                end_days = offset_days
            else:
                appt_date = ""
                conv_date = ""
                msg_date = ""

            # Total patients (distinct customers who've either conversed or booked)
            cur.execute(
                """
                SELECT COUNT(DISTINCT customer_id) FROM (
                    SELECT customer_id FROM conversations
                    WHERE clinic_id = %s {conv}
                    UNION
                    SELECT a.customer_id FROM appointments a
                    WHERE a.clinic_id = %s {appt}
                ) AS clinic_patients
                """.format(
                    conv=conv_date,
                    appt=appt_date,
                ),
                (clinic_id, start_days, end_days, clinic_id, start_days, end_days)
                if date_filter
                else (clinic_id, clinic_id),
            )
            total_patients = cur.fetchone()[0]

            # Total appointments
            cur.execute(
                ("SELECT COUNT(*) FROM appointments a WHERE a.clinic_id = %s " + appt_date),
                (clinic_id, start_days, end_days) if date_filter else (clinic_id,),
            )
            total_appointments = cur.fetchone()[0]

            # Total revenue
            cur.execute(
                """
                SELECT COALESCE(SUM(at.appointment_price), 0)
                FROM appointments a
                JOIN appointment_types at ON a.appointment_type_id = at.appointment_type_id
                WHERE a.clinic_id = %s
                  AND a.appointment_status != 'cancelled'
                  {appt}
                """.format(appt=appt_date),
                (clinic_id, start_days, end_days) if date_filter else (clinic_id,),
            )
            total_revenue = float(cur.fetchone()[0])

            # Total conversations (for the selected window)
            cur.execute(
                ("SELECT COUNT(*) FROM conversations WHERE clinic_id = %s " + conv_date),
                (clinic_id, start_days, end_days) if date_filter else (clinic_id,),
            )
            total_conversations = cur.fetchone()[0]

            # Converted conversations (distinct conversations that led to an appointment)
            cur.execute(
                """
                SELECT COUNT(DISTINCT c.conversation_id)
                FROM conversations c
                JOIN appointments a ON a.conversation_id = c.conversation_id
                WHERE c.clinic_id = %s {conv}
                """.format(conv=(
                    """
                    AND c.start_datetime >= NOW() - make_interval(days => %s)
                    AND c.start_datetime <  NOW() - make_interval(days => %s)
                    """ if date_filter else ""
                )),
                (clinic_id, start_days, end_days) if date_filter else (clinic_id,),
            )
            converted_conversations = cur.fetchone()[0]

            conversion_rate = (
                round((converted_conversations / total_conversations) * 100, 1)
                if total_conversations > 0 else 0
            )

            # Appointments grouped by day of week
            cur.execute(
                """
                SELECT EXTRACT(DOW FROM a.appointment_datetime)::int AS dow,
                       COUNT(*)
                FROM appointments a
                WHERE a.clinic_id = %s {appt}
                GROUP BY dow
                ORDER BY dow
                """.format(appt=appt_date),
                (clinic_id, start_days, end_days) if date_filter else (clinic_id,),
            )
            dow_rows = cur.fetchall()

            # Messages grouped by hour of day
            cur.execute(
                """
                SELECT EXTRACT(HOUR FROM m.message_timestamp)::int AS hour,
                       COUNT(*)
                FROM messages m
                JOIN conversations c ON m.conversation_id = c.conversation_id
                WHERE c.clinic_id = %s {msg}
                GROUP BY hour
                ORDER BY hour
                """.format(msg=msg_date),
                (clinic_id, start_days, end_days) if date_filter else (clinic_id,),
            )
            hour_rows = cur.fetchall()

        conn.close()

        # Map (0=Sun, 1=Mon … 6=Sat)
        day_names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
        dow_map = {row[0]: row[1] for row in dow_rows}
        appointments_by_day = [
            {"day": day_names[i], "count": dow_map.get(i, 0)}
            for i in [1, 2, 3, 4, 5, 6, 0]  # Mon–Sun ordering
        ]

        # Build 24-hour message activity (0–23), labelled as 12-hour format
        hour_map = {row[0]: row[1] for row in hour_rows}
        messages_by_hour = [
            {
                "hour": f"{h % 12 or 12}{'am' if h < 12 else 'pm'}",
                "count": hour_map.get(h, 0),
            }
            for h in range(24)
        ]

        return JsonResponse({
            "total_patients": total_patients,
            "total_appointments": total_appointments,
            "total_revenue": total_revenue,
            "total_conversations": total_conversations,
            "converted_conversations": converted_conversations,
            "conversion_rate": conversion_rate,
            "appointments_by_day": appointments_by_day,
            "messages_by_hour": messages_by_hour,
        })
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


def require_admin(request):
    """Verify the logged-in user is a platform admin (role_name='admin')."""
    staff_id = request.session.get("staff_id")
    if not staff_id:
        return JsonResponse({"error": "Authentication required."}, status=401)
    role = (request.session.get("role_name") or "").strip().lower()
    if role != "admin":
        return JsonResponse({"error": "Admin access required."}, status=403)
    return None


@csrf_exempt
@require_GET
def admin_stats(request):
    """Platform-level KPIs visible only to admin users."""
    err = require_admin(request)
    if err:
        return err

    # Total clinics in the sustem 
    try:
        conn = _get_db()
        with conn.cursor() as cur:
            cur.execute("SELECT COUNT(*) FROM clinics")
            total_clinics = cur.fetchone()[0]
    
    # Total appointments in the system across all clinics
            cur.execute("SELECT COUNT(*) FROM appointments")
            total_appointments = cur.fetchone()[0]

    # Total revenue across all clinics
            cur.execute(
                """
                SELECT COALESCE(SUM(at.appointment_price), 0)
                FROM appointments a
                JOIN appointment_types at ON a.appointment_type_id = at.appointment_type_id
                WHERE a.appointment_status != 'cancelled'
                """
            )
            total_revenue = float(cur.fetchone()[0])

    # Total conversations across all clinics
            cur.execute("SELECT COUNT(*) FROM conversations")
            total_conversations = cur.fetchone()[0]

    # Appointments grouped by day of week across all clinics
            cur.execute(
                """
                SELECT EXTRACT(DOW FROM a.appointment_datetime)::int AS dow,
                       COUNT(*)
                FROM appointments a
                GROUP BY dow
                ORDER BY dow
                """
            )
            dow_rows = cur.fetchall()
        conn.close()

        day_names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
        dow_map = {row[0]: row[1] for row in dow_rows}
        appointments_by_day = [
            {"day": day_names[i], "count": dow_map.get(i, 0)}
            for i in [1, 2, 3, 4, 5, 6, 0]  # used from above
        ]

        return JsonResponse({
            "total_clinics": total_clinics,
            "total_appointments": total_appointments,
            "total_revenue": total_revenue,
            "total_conversations": total_conversations,
            "appointments_by_day": appointments_by_day,
        })
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
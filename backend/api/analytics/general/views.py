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

# checks if the user is an admin
def _is_platform_admin(request) -> bool:
    role = (request.session.get("role_name") or "").strip().lower()
    staff_name = (request.session.get("staff_name") or "").strip().lower()
    staff_email = (request.session.get("staff_email") or "").strip().lower()
    return role == "admin" or staff_name == "lunax digital" or staff_email in {"lunaxdigital", "lunaxdigital@lunaxdigital.com"}

# checks if the user is a clinic staff
def _resolve_clinic_scope(request):
    """
    Returns (clinic_id_or_none, error_response_or_none).

    - Admin can pass ?clinic_id=<uuid> to select a clinic.
    - If admin omits clinic_id, stats are aggregated across ALL clinics.
    - Clinic staff are always scoped to their session clinic_id.
    """
    staff_id = request.session.get("staff_id")
    if not staff_id:
        return None, JsonResponse({"error": "Authentication required."}, status=401)

    requested = (request.GET.get("clinic_id") or "").strip()

    if _is_platform_admin(request):
        return (requested or None), None

    clinic_id = request.session.get("clinic_id")
    if not clinic_id:
        return None, JsonResponse({"error": "No clinic associated with this account."}, status=403)

    if requested and requested != str(clinic_id):
        return None, JsonResponse({"error": "Only platform admins may filter by `clinic_id`."}, status=403)

    return clinic_id, None

# clinic only stats 
@csrf_exempt
@require_GET
def general_stats(request):
    clinic_id, err = _resolve_clinic_scope(request)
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

            conv_clinic = "AND clinic_id = %s" if clinic_id else ""
            appt_clinic = "AND a.clinic_id = %s" if clinic_id else ""
            msg_clinic = "AND c.clinic_id = %s" if clinic_id else ""

            def _params(*extra):
                return (clinic_id, *extra) if clinic_id else tuple(extra)

            # Total patients (distinct customers who've either conversed or booked)
            sql = """
                SELECT COUNT(DISTINCT customer_id) FROM (
                    SELECT customer_id FROM conversations
                    WHERE 1=1 {conv_clinic} {conv}
                    UNION
                    SELECT a.customer_id FROM appointments a
                    WHERE 1=1 {appt_clinic} {appt}
                ) AS clinic_patients
            """.format(
                conv_clinic=("AND clinic_id = %s" if clinic_id else ""),
                appt_clinic=("AND a.clinic_id = %s" if clinic_id else ""),
                conv=conv_date,
                appt=appt_date,
            )

            if clinic_id:
                if date_filter:
                    params = (clinic_id, start_days, end_days, clinic_id, start_days, end_days)
                else:
                    params = (clinic_id, clinic_id)
            else:
                if date_filter:
                    params = (start_days, end_days, start_days, end_days)
                else:
                    params = ()

            cur.execute(sql, params)
            total_patients = cur.fetchone()[0]

            # Total appointments
            cur.execute(
                ("SELECT COUNT(*) FROM appointments a WHERE 1=1 " + appt_clinic + " " + appt_date),
                _params(start_days, end_days) if date_filter else _params(),
            )
            total_appointments = cur.fetchone()[0]

            # Total revenue
            cur.execute(
                """
                SELECT COALESCE(SUM(at.appointment_price), 0)
                FROM appointments a
                JOIN appointment_types at ON a.appointment_type_id = at.appointment_type_id
                WHERE 1=1
                  {appt_clinic}
                  AND a.appointment_status != 'cancelled'
                  {appt}
                """.format(appt_clinic=appt_clinic, appt=appt_date),
                _params(start_days, end_days) if date_filter else _params(),
            )
            total_revenue = float(cur.fetchone()[0])

            # Total conversations (for the selected window)
            cur.execute(
                ("SELECT COUNT(*) FROM conversations WHERE 1=1 " + conv_clinic + " " + conv_date),
                _params(start_days, end_days) if date_filter else _params(),
            )
            total_conversations = cur.fetchone()[0]

            # Converted conversations (distinct conversations that led to an appointment)
            cur.execute(
                """
                SELECT COUNT(DISTINCT c.conversation_id)
                FROM conversations c
                JOIN appointments a ON a.conversation_id = c.conversation_id
                WHERE 1=1
                  {c_clinic}
                  {conv}
                """.format(
                    c_clinic=("AND c.clinic_id = %s" if clinic_id else ""),
                    conv=(
                        """
                        AND c.start_datetime >= NOW() - make_interval(days => %s)
                        AND c.start_datetime <  NOW() - make_interval(days => %s)
                        """ if date_filter else ""
                    ),
                ),
                _params(start_days, end_days) if date_filter else _params(),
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
                WHERE 1=1 {appt_clinic} {appt}
                GROUP BY dow
                ORDER BY dow
                """.format(appt_clinic=appt_clinic, appt=appt_date),
                _params(start_days, end_days) if date_filter else _params(),
            )
            dow_rows = cur.fetchall()

            # Messages grouped by hour of day
            cur.execute(
                """
                SELECT EXTRACT(HOUR FROM m.message_timestamp)::int AS hour,
                       COUNT(*)
                FROM messages m
                JOIN conversations c ON m.conversation_id = c.conversation_id
                WHERE 1=1 {msg_clinic} {msg}
                GROUP BY hour
                ORDER BY hour
                """.format(msg_clinic=msg_clinic, msg=msg_date),
                _params(start_days, end_days) if date_filter else _params(),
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


# admin only leaderboard 
@csrf_exempt
@require_GET
def general_leaderboard(request):
    """Admin-only leaderboard ranking clinics by revenue, conversations, etc."""
    staff_id = request.session.get("staff_id")
    if not staff_id:
        return JsonResponse({"error": "Authentication required."}, status=401)

    role = (request.session.get("role_name") or "").strip().lower()
    if role != "admin":
        return JsonResponse({"error": "Only platform admins may access the leaderboard."}, status=403)

    days_param = request.GET.get("days", "1")
    offset_param = request.GET.get("offset_days", "0")

    try:
        days = int(days_param)
        if days <= 0:
            return JsonResponse({"error": "days must be a positive integer."}, status=400)
    except ValueError:
        return JsonResponse({"error": "Invalid days parameter."}, status=400)

    try:
        offset_days = int(offset_param)
        if offset_days < 0:
            return JsonResponse({"error": "offset_days must be >= 0."}, status=400)
    except ValueError:
        return JsonResponse({"error": "Invalid offset_days parameter."}, status=400)

    start_days = offset_days + days
    end_days = offset_days

    try:
        conn = _get_db()
        try:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT
                      cl.clinic_id::text AS clinic_id,
                      cl.clinic_name AS clinic_name,
                      COALESCE(conv.total_conversations, 0)::int AS total_conversations,
                      COALESCE(appt.total_appointments, 0)::int AS total_appointments,
                      COALESCE(appt.total_revenue, 0)::float AS total_revenue
                    FROM clinics cl
                    LEFT JOIN (
                      SELECT c.clinic_id, COUNT(*) AS total_conversations
                      FROM conversations c
                      WHERE c.start_datetime >= NOW() - make_interval(days => %s)
                        AND c.start_datetime <  NOW() - make_interval(days => %s)
                      GROUP BY c.clinic_id
                    ) conv ON conv.clinic_id = cl.clinic_id
                    LEFT JOIN (
                      SELECT a.clinic_id,
                             COUNT(*) AS total_appointments,
                             COALESCE(SUM(at.appointment_price), 0) AS total_revenue
                      FROM appointments a
                      JOIN appointment_types at ON a.appointment_type_id = at.appointment_type_id
                      WHERE a.appointment_status != 'cancelled'
                        AND a.appointment_datetime >= NOW() - make_interval(days => %s)
                        AND a.appointment_datetime <  NOW() - make_interval(days => %s)
                      GROUP BY a.clinic_id
                    ) appt ON appt.clinic_id = cl.clinic_id
                    ORDER BY total_revenue DESC, total_conversations DESC, cl.clinic_name ASC
                    """,
                    (start_days, end_days, start_days, end_days),
                )
                rows = cur.fetchall()
        finally:
            conn.close()

        result = []
        for clinic_id, clinic_name, total_conversations, total_appointments, total_revenue in rows:
            conversion_rate = (
                round((total_appointments / total_conversations) * 100, 1)
                if total_conversations > 0
                else 0.0
            )
            result.append({
                "clinic_id": clinic_id,
                "clinic_name": clinic_name,
                "total_conversations": total_conversations,
                "total_appointments": total_appointments,
                "total_revenue": float(total_revenue or 0),
                "converted_conversations": total_appointments,
                "conversion_rate": conversion_rate,
            })

        return JsonResponse({"rows": result})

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

# admin only stats 
@csrf_exempt
@require_GET
def admin_stats(request):
    """Platform-level KPIs visible only to admin users."""
    err = require_admin(request)
    if err:
        return err

    days_param = request.GET.get("days", "all")

    if days_param == "all":
        date_filter = None
    else:
        try:
            date_filter = int(days_param)
            if date_filter <= 0:
                return JsonResponse({"error": "days must be a positive integer or 'all'."}, status=400)
        except ValueError:
            return JsonResponse({"error": "Invalid days parameter."}, status=400)

    if date_filter:
        appt_where = "AND a.appointment_datetime >= NOW() - make_interval(days => %s)"
        conv_where = "AND start_datetime >= NOW() - make_interval(days => %s)"
        msg_where = "AND m.message_timestamp >= NOW() - make_interval(days => %s)"
        params = (date_filter,)
    else:
        appt_where = ""
        conv_where = ""
        msg_where = ""
        params = ()
    # gets the total clinics in the sustem
    try:
        conn = _get_db()
        with conn.cursor() as cur:
            cur.execute("SELECT COUNT(*) FROM clinics")
            total_clinics = cur.fetchone()[0]

    # gets the total appointments in the system
            cur.execute(
                "SELECT COUNT(*) FROM appointments a WHERE 1=1 " + appt_where,
                params,
            )
            total_appointments = cur.fetchone()[0]

    # gets the total revenue in the system
            cur.execute(
                """
                SELECT COALESCE(SUM(at.appointment_price), 0)
                FROM appointments a
                JOIN appointment_types at ON a.appointment_type_id = at.appointment_type_id
                WHERE a.appointment_status != 'cancelled'
                  {appt}
                """.format(appt=appt_where),
                params,
            )
            total_revenue = float(cur.fetchone()[0])

    # gets the total conversations in the system
            cur.execute(
                "SELECT COUNT(*) FROM conversations WHERE 1=1 " + conv_where,
                params,
            )
            total_conversations = cur.fetchone()[0]

    # gets the appointments grouped by day of week
            cur.execute(
                """
                SELECT EXTRACT(DOW FROM a.appointment_datetime)::int AS dow,
                       COUNT(*)
                FROM appointments a
                WHERE 1=1 {appt}
                GROUP BY dow
                ORDER BY dow
                """.format(appt=appt_where),
                params,
            )
            dow_rows = cur.fetchall()

    # gets the messages grouped by hour of day
            cur.execute(
                """
                SELECT EXTRACT(HOUR FROM m.message_timestamp)::int AS hour,
                       COUNT(*)
                FROM messages m
                WHERE 1=1 {msg}
                GROUP BY hour
                ORDER BY hour
                """.format(msg=msg_where),
                params,
            )
            hour_rows = cur.fetchall()
        conn.close()

        day_names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
        dow_map = {row[0]: row[1] for row in dow_rows}
        appointments_by_day = [
            {"day": day_names[i], "count": dow_map.get(i, 0)}
            for i in [1, 2, 3, 4, 5, 6, 0]
        ]

        hour_map = {row[0]: row[1] for row in hour_rows}
        messages_by_hour = [
            {
                "hour": f"{h % 12 or 12}{'am' if h < 12 else 'pm'}",
                "count": hour_map.get(h, 0),
            }
            for h in range(24)
        ]

        return JsonResponse({
            "total_clinics": total_clinics,
            "total_appointments": total_appointments,
            "total_revenue": total_revenue,
            "total_conversations": total_conversations,
            "appointments_by_day": appointments_by_day,
            "messages_by_hour": messages_by_hour,
        })
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

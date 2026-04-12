"""Admin-only clinic listing endpoint for analytics dropdown."""

from __future__ import annotations

from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from api.conversations.views.queries import get_db_connection


def _is_platform_admin(request) -> bool:
    role = (request.session.get("role_name") or "").strip().lower()
    staff_name = (request.session.get("staff_name") or "").strip().lower()
    staff_email = (request.session.get("staff_email") or "").strip().lower()
    return role == "admin" or staff_name == "lunax digital" or staff_email in {"lunaxdigital", "lunaxdigital@lunaxdigital.com"}


@api_view(["GET"])
def list_clinics(request):
    """Return clinics for dropdown.

    - Platform admin: returns all clinics
    - Clinic staff: returns just their clinic
    """
    if not request.session.get("staff_id"):
        return Response({"error": "Authentication required."}, status=status.HTTP_401_UNAUTHORIZED)

    clinic_id = request.session.get("clinic_id")

    try:
        conn = get_db_connection()
        with conn.cursor() as cur:
            if _is_platform_admin(request):
                cur.execute("SELECT clinic_id::text, clinic_name FROM clinics ORDER BY clinic_name")
                rows = cur.fetchall()
            else:
                if not clinic_id:
                    return Response({"error": "Conversation access is only for clinic staff."}, status=status.HTTP_403_FORBIDDEN)
                cur.execute(
                    "SELECT clinic_id::text, clinic_name FROM clinics WHERE clinic_id = %s",
                    (clinic_id,),
                )
                rows = cur.fetchall()
        conn.close()
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    return Response(
        {
            "clinics": [{"clinic_id": r[0], "clinic_name": r[1]} for r in rows],
        },
        status=status.HTTP_200_OK,
    )

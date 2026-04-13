import psycopg2
from django.conf import settings
from rest_framework.response import Response
from rest_framework import status


def get_db_connection():
    db = settings.DATABASES['default']
    return psycopg2.connect(
        dbname=db['NAME'],
        user=db['USER'],
        password=db.get('PASSWORD', ''),
        host=db.get('HOST', 'localhost'),
        port=db.get('PORT', '5432'),
    )


def require_clinic_staff(request):
    """Logged-in staff with a clinic session (401 if anonymous, 403 if platform staff with no clinic)."""
    staff_id = request.session.get('staff_id')
    role_name = request.session.get("role_name")
    session_clinic_id = request.session.get("clinic_id")
    requested_clinic_id = request.GET.get("clinic_id") or request.data.get("clinic_id")

    if not staff_id:
        return None, None, Response(
            {'error': 'Authentication required.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )
    
    if role_name == "admin":
        if not requested_clinic_id:
            return None, None, Response({'error': 'clinic_id is required for admin users.'}, status=status.HTTP_400_BAD_REQUEST)
        return staff_id, requested_clinic_id, None

    if not session_clinic_id:
        return None, None, Response({'error': 'No clinic associated with this account.'}, status=status.HTTP_403_FORBIDDEN)

    return staff_id, session_clinic_id, None
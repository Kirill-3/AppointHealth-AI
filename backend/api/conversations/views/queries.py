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
    if not staff_id:
        return None, None, Response(
            {'error': 'Authentication required.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )
    clinic_id = request.session.get('clinic_id')
    if not clinic_id:
        return None, None, Response(
            {'error': 'Conversation access is only for clinic staff.'},
            status=status.HTTP_403_FORBIDDEN,
        )
    return staff_id, clinic_id, None
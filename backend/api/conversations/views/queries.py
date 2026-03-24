import psycopg
from django.conf import settings
from rest_framework.response import Response
from rest_framework import status


def get_db_connection():
    db = settings.DATABASES['default']
    return psycopg.connect(
        dbname=db['NAME'],
        user=db['USER'],
        password=db.get('PASSWORD', ''),
        host=db.get('HOST', 'localhost'),
        port=db.get('PORT', '5432'),
    )


def require_staff_session(request):
    staff_id = request.session.get('staff_id')
    if not staff_id:
        return None, Response({'error': 'Authentication required.'}, status=status.HTTP_401_UNAUTHORIZED)
    return staff_id, None
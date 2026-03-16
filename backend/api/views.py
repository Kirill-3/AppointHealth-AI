import json
import bcrypt
import psycopg2
from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

# Connect to the database using information from the settings.py
def get_db_connection():
    db = settings.DATABASES['default']
    return psycopg2.connect(
        dbname=db['NAME'],
        password=db.get('PASSWORD', ''),
        host=db.get('HOST', 'localhost'),
        port=db.get('PORT', '5432'),
    )

# Handles the errors before accessing the database
@csrf_exempt
@require_POST
def register(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    name = data.get('name', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '')
    clinic_name = data.get('clinicName', '').strip()
    address = data.get('address', '').strip()
    postcode = data.get('postcode', '').strip()

    if not all([name, email, password, clinic_name, address, postcode]):
        return JsonResponse({'error': 'All fields are required.'}, status=400)

    if len(name) < 2:
        return JsonResponse({'error': 'Name must be at least 2 characters.'}, status=400)

    if len(password) < 8:
        return JsonResponse({'error': 'Password must be at least 8 characters.'}, status=400)

    password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

    # After passing the checks, we can access the database and the data is added to the database
    try:
        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute("SELECT clinic_id FROM clinics WHERE clinic_name = %s", (clinic_name,))
        if cur.fetchone():
            cur.close()
            conn.close()
            return JsonResponse({'error': 'A clinic with this name already exists.'}, status=400)

        cur.execute(
            """
            INSERT INTO clinics (clinic_name, address, postcode)
            VALUES (%s, %s, %s)
            RETURNING clinic_id
            """,
            (clinic_name, address, postcode)
        )
        clinic_id = cur.fetchone()[0]

        cur.execute("SELECT role_id FROM roles WHERE role_name = 'owner'")
        role = cur.fetchone()
        role_id = role[0] if role else None

        cur.execute("SELECT staff_id FROM staff WHERE staff_email = %s", (email,))
        if cur.fetchone():
            conn.rollback()
            cur.close()
            conn.close()
            return JsonResponse({'error': 'An account with this email already exists.'}, status=400)

        cur.execute(
            """
            INSERT INTO staff (staff_name, clinic_id, role_id, staff_email, password_hash)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING staff_id
            """,
            (name, clinic_id, role_id, email, password_hash)
        )
        staff_id = cur.fetchone()[0]

        conn.commit()
        cur.close()
        conn.close()

        return JsonResponse({
            'message': 'Account created successfully!',
            'staff_id': str(staff_id),
            'clinic_id': str(clinic_id),
        }, status=201)

    except psycopg2.IntegrityError as e:
        conn.rollback()
        cur.close()
        conn.close()
        if 'postcode' in str(e):
            return JsonResponse({'error': 'A clinic with this postcode already exists.'}, status=400)
        if 'address' in str(e):
            return JsonResponse({'error': 'A clinic with this address already exists.'}, status=400)
        return JsonResponse({'error': 'This clinic already exists.'}, status=400)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# Handles the errors before accessing the database
@csrf_exempt
@require_POST
def login(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    email = data.get('email', '').strip()
    password = data.get('password', '')

    if not email or not password:
        return JsonResponse({'error': 'Email and password are required.'}, status=400)

    # Try to connect to the database and login the user
    try:
        conn = get_db_connection()
        cur = conn.cursor()

        # Try to find the user in the database
        cur.execute(
            "SELECT staff_id, staff_name, password_hash FROM staff WHERE staff_email = %s",
            (email,)
        )
        staff = cur.fetchone()
        # Close the cursor and the connection to the database
        cur.close()
        conn.close()

        # If the user is not found, return an error
        if not staff:
            return JsonResponse({'error': 'Incorrect email.'}, status=400)

        # If the user is found, check the password
        staff_id, staff_name, password_hash = staff

        if not bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8')):
            return JsonResponse({'error': 'Incorrect password.'}, status=400)

        return JsonResponse({
            'message': f'Welcome back, {staff_name}!',
            'staff_id': str(staff_id),
        }, status=200)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

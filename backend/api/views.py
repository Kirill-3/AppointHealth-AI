import json
import re
import bcrypt
import psycopg2
from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST, require_GET

# POST request body parser
def _parse_json_body(request):
    """Parse JSON POST body; returns (data_dict, None) or (None, JsonResponse error)."""
    try:
        return json.loads(request.body), None
    except json.JSONDecodeError:
        return None, JsonResponse({'error': 'Invalid JSON'}, status=400)


# Connect to the database using information from the settings.py
def get_db_connection():
    db = settings.DATABASES['default']
    return psycopg2.connect(
        dbname=db['NAME'],
        user=db['USER'],
        password=db.get('PASSWORD', ''),
        host=db.get('HOST', 'localhost'),
        port=db.get('PORT', '5432'),
    )


# Handles the errors before accessing the database
@csrf_exempt
@require_POST
def register(request):
    # Only platform admins may create new clinic + owner accounts (enforced server-side).
    staff_session_id = request.session.get('staff_id')
    if not staff_session_id:
        return JsonResponse({'error': 'Authentication required.'}, status=401)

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

    if not re.search(r'[A-Z]', password):
        return JsonResponse({'error': 'Password must contain at least one uppercase letter.'}, status=400)

    if not re.search(r'[a-z]', password):
        return JsonResponse({'error': 'Password must contain at least one lowercase letter.'}, status=400)

    if not re.search(r'[0-9]', password):
        return JsonResponse({'error': 'Password must contain at least one number.'}, status=400)

    password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt(rounds=12)).decode('utf-8')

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
    data, err = _parse_json_body(request)
    if err:
        return err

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
            """
            SELECT s.staff_id, s.staff_name, s.password_hash, r.role_name, s.clinic_id
            FROM staff s
            LEFT JOIN roles r ON s.role_id = r.role_id
            WHERE s.staff_email = %s
            """,
            (email,),
        )
        staff = cur.fetchone()
        # Close the cursor and the connection to the database
        cur.close()
        conn.close()

        if not staff:
            return JsonResponse({'error': 'Invalid email or password.'}, status=400)

        staff_id, staff_name, password_hash, role_name, clinic_id = staff

        if not password_hash or not bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8')):
            return JsonResponse({'error': 'Invalid email or password.'}, status=400)

        request.session.flush()
        request.session['staff_id'] = str(staff_id)
        request.session['staff_name'] = staff_name
        request.session['staff_email'] = email
        request.session['role_name'] = role_name or ''
        # Used to scope clinic data. omit if staff has no clinic.
        if clinic_id is not None:
            request.session['clinic_id'] = str(clinic_id)

        response_body = {
            'message': f'Welcome, {staff_name}!',
            'staff_id': str(staff_id),
            'staff_name': staff_name,
            'role_name': role_name or '',
            'clinic_id': str(clinic_id) if clinic_id is not None else None,
        }
        return JsonResponse(response_body, status=200)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_GET
def session_check(request):
    staff_id = request.session.get('staff_id')
    if not staff_id:
        return JsonResponse({'authenticated': False}, status=401)

    # Role comes from DB so promotions/demotions apply without a new login; invalidates deleted staff.
    try:
        conn = get_db_connection()
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT s.staff_name, s.staff_email, r.role_name, s.clinic_id
                FROM staff s
                LEFT JOIN roles r ON s.role_id = r.role_id
                WHERE s.staff_id = %s
                """,
                (staff_id,),
            )
            row = cur.fetchone()
        conn.close()
    except Exception:
        return JsonResponse({'authenticated': False}, status=401)

    if not row:
        request.session.flush()
        return JsonResponse({'authenticated': False}, status=401)

    staff_name, staff_email, role_name, clinic_id = row[0], row[1], (row[2] or ''), row[3]
    request.session['staff_name'] = staff_name
    request.session['staff_email'] = staff_email or ''
    request.session['role_name'] = role_name
    if clinic_id is not None:
        request.session['clinic_id'] = str(clinic_id)
    else:
        request.session.pop('clinic_id', None)
    request.session.modified = True

    return JsonResponse({
        'authenticated': True,
        'staff_id': staff_id,
        'staff_name': staff_name,
        'staff_email': staff_email or '',
        'role_name': role_name,
        'clinic_id': str(clinic_id) if clinic_id is not None else None,
    })


@csrf_exempt
@require_GET
def account_details(request):
    """Return full account details for the logged-in user."""
    staff_id = request.session.get('staff_id')
    if not staff_id:
        return JsonResponse({'error': 'Authentication required.'}, status=401)

    try:
        conn = get_db_connection()
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT s.staff_name, s.staff_email,
                       r.role_name, c.clinic_name, s.google_calendar_link
                FROM staff s
                LEFT JOIN roles r ON s.role_id = r.role_id
                LEFT JOIN clinics c ON s.clinic_id = c.clinic_id
                WHERE s.staff_id = %s::uuid
                """,
                (staff_id,),
            )
            row = cur.fetchone()
        conn.close()
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

    if not row:
        return JsonResponse({'error': 'User not found.'}, status=404)

    staff_name, staff_email, role_name, clinic_name, calendar_link = row

    return JsonResponse({
        'staff_name': staff_name or '',
        'staff_email': staff_email or '',
        'role_name': role_name or '',
        'clinic_name': clinic_name or 'N/A',
        'google_calendar_link': calendar_link or '',
    })


@csrf_exempt
@require_POST
def logout(request):
    request.session.flush()
    return JsonResponse({'message': 'Logged out successfully.'})


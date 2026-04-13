import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST, require_GET
from api.views import get_db_connection
from psycopg2 import IntegrityError


def _require_clinic_session(request):
    """Return (clinic_id, None) or (None, JsonResponse error) based on session."""
    staff_id = request.session.get('staff_id')
    role_name = request.session.get('role_name')
    session_clinic_id = request.session.get('clinic_id')
    requested_clinic_id = request.GET.get('clinic_id') or request.POST.get('clinic_id')

    if role_name == 'admin':
        if not requested_clinic_id:
            return None, JsonResponse({'error': 'clinic_id is required for admin users.'}, status=400)
        return requested_clinic_id, None

    return session_clinic_id, None


# ── Public ────────────────────────────────────────────────────────────────────

@csrf_exempt # Will not be logged in so no csrf needed
@require_POST
def signup(request):
    """
    POST /api/leads/signup/

    Flow:
    1. Parse and validate incoming data
    2. Check if a customer with this email or phone already exists
       - If YES  → reuse existing customer_id
       - If NO   → create a new customer record
    3. Create a new lead. (With existing or new customer_id)
    """
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON.'}, status=400)

    name                       = data.get('name', '').strip()
    email                      = data.get('email', '').strip().lower() or None
    phone_number               = data.get('phone_number', '').strip() or None
    qualifying_detail          = data.get('qualifying_detail', '').strip() or None
    preferred_contact_datetime = data.get('preferred_contact_datetime') or None
    clinic_id                  = data.get('clinic_id') or None

    # Validation
    if not name:
        return JsonResponse({'error': 'Name is required.'}, status=400)
    if not email and not phone_number:
        return JsonResponse({'error': 'Email or phone number is required.'}, status=400)

    try:
        conn = get_db_connection()
        cur = conn.cursor()

        # Check if customer already exists
        cur.execute(
            """
            SELECT customer_id, customer_email, phone_number FROM customers
            WHERE customer_email ILIKE %s OR phone_number = %s
            LIMIT 1
            """,
            (email, phone_number)
        )
        row = cur.fetchone()

        print(f"DEBUG: Found row: {row}") # DEBUG -- REMOVE AFTER TESTING

        if row:
            # Existing customer
            customer_id, existing_email, existing_phone = row
            # Update customer name if new info is provided, email and phone number arn't updated to avoid hijaching
            if email != existing_email or phone_number != existing_phone:
                cur.execute(
                    """
                    UPDATE customers
                    SET customer_name = %s,
                    WHERE customer_id = %s
                    """,
                    (name, customer_id)
                )
        else:
            # Create new customer
            cur.execute(
                """
                INSERT INTO customers (customer_name, customer_email, phone_number)
                VALUES (%s, %s, %s)
                RETURNING customer_id
                """,
                (name, email, phone_number)
            )
            customer_id = cur.fetchone()[0]

        # Create new lead
        cur.execute(
            """
            INSERT INTO leads (customer_id, qualifying_detail, clinic_id, preferred_contact_datetime)
            VALUES (%s, %s, %s, %s)
            RETURNING lead_id
            """,
            (customer_id,  qualifying_detail, clinic_id, preferred_contact_datetime)
        )

        conn.commit()
    except IntegrityError:
        # THIS IS THE KEY: If the database says "Already Exists", we catch it here
        conn.rollback()
        return JsonResponse({
            'error': 'This email or phone number is already registered to another account.'
        }, status=400)

    except Exception as e:
        conn.rollback()
        cur.close()
        conn.close()
        return JsonResponse({'error': str(e)}, status=500)

    finally:
        cur.close()
        conn.close()

        return JsonResponse(
            {'message': 'Details received. We will be in touch shortly.'},
            status=201
        )

# ── Admin ─────────────────────────────────────────────────────────────────────

@csrf_exempt
@require_GET
def lead_list(request):
    """
    GET /api/leads/
    Returns all leads joined with customer details.
    Staff session required.
    """
    clinic_id, err = _require_clinic_session(request)
    if err:
        return err

    # Staff with no clinic (e.g. platform admin) see an empty list
    if not clinic_id:
        return JsonResponse([], safe=False)

    try:
        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute(
            """
            SELECT
                l.lead_id,
                l.customer_id,
                l.qualifying_detail,
                l.preferred_contact_datetime,
                c.customer_name,
                c.customer_email,
                c.phone_number
            FROM leads l
            JOIN customers c ON l.customer_id = c.customer_id
            WHERE l.clinic_id = %s
            ORDER BY l.preferred_contact_datetime DESC NULLS LAST
            """,
            (clinic_id,)
        )
        rows = cur.fetchall()
        cur.close()
        conn.close()

        leads = [
            {
                'lead_id':                     str(row[0]),
                'customer_id':                 str(row[1]),
                'qualifying_detail':           row[2],
                'preferred_contact_datetime':  row[3].isoformat() if row[3] else None,
                'customer_name':               row[4],
                'customer_email':              row[5],
                'phone_number':                row[6],
            }
            for row in rows
        ]

        return JsonResponse(leads, safe=False)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
def lead_detail(request, lead_id):
    """
    GET    /api/leads/<lead_id>/  — retrieve single lead with customer details
    PATCH  /api/leads/<lead_id>/  — update qualifying_detail or preferred_contact_datetime
    DELETE /api/leads/<lead_id>/  — delete lead only (customer record is kept)
    Staff session required.
    """
    clinic_id, err = _require_clinic_session(request)
    if err:
        return err

    if not clinic_id:
        return JsonResponse({'error': 'Lead not found.'}, status=404)

    if request.method == 'GET':
        try:
            conn = get_db_connection()
            cur = conn.cursor()

            cur.execute(
                """
                SELECT
                    l.lead_id,
                    l.customer_id,
                    l.qualifying_detail,
                    l.preferred_contact_datetime,
                    c.customer_name,
                    c.customer_email,
                    c.phone_number
                FROM leads l
                JOIN customers c ON l.customer_id = c.customer_id
                WHERE l.lead_id = %s AND l.clinic_id = %s
                """,
                (str(lead_id), clinic_id)
            )
            row = cur.fetchone()
            cur.close()
            conn.close()

            if not row:
                return JsonResponse({'error': 'Lead not found.'}, status=404)

            return JsonResponse({
                'lead_id':                    str(row[0]),
                'customer_id':                str(row[1]),
                'qualifying_detail':          row[2],
                'preferred_contact_datetime': row[3].isoformat() if row[3] else None,
                'customer_name':              row[4],
                'customer_email':             row[5],
                'phone_number':               row[6],
            })

        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

    elif request.method == 'PATCH':
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON.'}, status=400)

        fields = []
        values = []

        if 'qualifying_detail' in data:
            fields.append('qualifying_detail = %s')
            values.append(data['qualifying_detail'] or None)

        if 'preferred_contact_datetime' in data:
            fields.append('preferred_contact_datetime = %s')
            values.append(data['preferred_contact_datetime'] or None)

        if not fields:
            return JsonResponse({'error': 'No valid fields to update.'}, status=400)

        values.append(str(lead_id))
        values.append(clinic_id)

        try:
            conn = get_db_connection()
            cur = conn.cursor()

            cur.execute(
                f"UPDATE leads SET {', '.join(fields)} WHERE lead_id = %s AND clinic_id = %s",
                values
            )

            if cur.rowcount == 0:
                conn.rollback()
                cur.close()
                conn.close()
                return JsonResponse({'error': 'Lead not found.'}, status=404)

            conn.commit()
            cur.close()
            conn.close()

            return JsonResponse({'message': 'Lead updated successfully.'})

        except Exception as e:
            conn.rollback()
            return JsonResponse({'error': str(e)}, status=500)

    elif request.method == 'DELETE':
        try:
            conn = get_db_connection()
            cur = conn.cursor()

            cur.execute("DELETE FROM leads WHERE lead_id = %s", (str(lead_id),clinic_id))

            if cur.rowcount == 0:
                conn.rollback()
                cur.close()
                conn.close()
                return JsonResponse({'error': 'Lead not found.'}, status=404)

            conn.commit()
            cur.close()
            conn.close()

            return JsonResponse({'message': 'Lead deleted.'})

        except Exception as e:
            conn.rollback()
            return JsonResponse({'error': str(e)}, status=500)

    return JsonResponse({'error': 'Method not allowed.'}, status=405)
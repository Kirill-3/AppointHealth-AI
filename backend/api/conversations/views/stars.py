from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .queries import get_db_connection, require_clinic_staff


@api_view(['GET'])
def conversation_stars_list(request):
    staff_id, clinic_id, err = require_clinic_staff(request)
    if err:
        return err

    try:
        conn = get_db_connection()
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT cs.conversation_id
                FROM conversation_stars cs
                JOIN conversations c ON c.conversation_id = cs.conversation_id
                WHERE cs.staff_id = %s AND c.clinic_id = %s::uuid
                ORDER BY cs.starred_at DESC
                """,
                (staff_id, clinic_id),
            )
            rows = cur.fetchall()
        conn.close()

        return Response({'starred_ids': [str(r[0]) for r in rows]}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['PUT'])
def conversation_star_detail(request, conversation_id):
    staff_id, clinic_id, err = require_clinic_staff(request)
    if err:
        return err

    starred = request.data.get('starred', None)
    if type(starred) is not bool:
        return Response({'error': '`starred` must be boolean.'}, status=status.HTTP_400_BAD_REQUEST)

    staff_id_param = str(staff_id)
    clinic_id_param = str(clinic_id)
    conversation_id_param = str(conversation_id)

    try:
        conn = get_db_connection()
        with conn.cursor() as cur:
            cur.execute(
                "SELECT 1 FROM conversations WHERE conversation_id = %s::uuid AND clinic_id = %s::uuid",
                (conversation_id_param, clinic_id_param),
            )
            if cur.fetchone() is None:
                return Response({'error': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

            if starred:
                cur.execute(
                    """
                    INSERT INTO conversation_stars (staff_id, conversation_id)
                    VALUES (%s, %s)
                    ON CONFLICT (staff_id, conversation_id) DO NOTHING
                    """,
                    (staff_id_param, conversation_id_param),
                )
            else:
                cur.execute(
                    """
                    DELETE FROM conversation_stars
                    WHERE staff_id = %s AND conversation_id = %s
                    """,
                    (staff_id_param, conversation_id_param),
                )

        conn.commit()
        conn.close()

        return Response({'conversation_id': conversation_id_param, 'starred': starred}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
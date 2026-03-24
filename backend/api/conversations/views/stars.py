from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .queries import get_db_connection, require_staff_session


@api_view(['GET'])
def conversation_stars_list(request):
    staff_id, err = require_staff_session(request)
    if err:
        return err

    try:
        conn = get_db_connection()
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT conversation_id
                FROM conversation_stars
                WHERE staff_id = %s
                ORDER BY starred_at DESC
                """,
                (staff_id,),
            )
            rows = cur.fetchall()
        conn.close()

        return Response({'starred_ids': [str(r[0]) for r in rows]}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['PUT'])
def conversation_star_detail(request, conversation_id):
    staff_id, err = require_staff_session(request)
    if err:
        return err

    starred = request.data.get('starred', None)
    if type(starred) is not bool:
        return Response({'error': '`starred` must be boolean.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        conn = get_db_connection()
        with conn.cursor() as cur:
            if starred:
                cur.execute(
                    """
                    INSERT INTO conversation_stars (staff_id, conversation_id)
                    VALUES (%s, %s)
                    ON CONFLICT (staff_id, conversation_id) DO NOTHING
                    """,
                    (staff_id, conversation_id),
                )
            else:
                cur.execute(
                    """
                    DELETE FROM conversation_stars
                    WHERE staff_id = %s AND conversation_id = %s
                    """,
                    (staff_id, conversation_id),
                )

        conn.commit()
        conn.close()

        return Response({'conversation_id': str(conversation_id), 'starred': starred}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
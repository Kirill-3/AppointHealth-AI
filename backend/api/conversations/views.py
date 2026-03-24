import uuid

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Conversation
from django.conf import settings
from .serializers import ConversationSerializer
from .models import Message
from .serializers import MessageSerializer
import psycopg

#Validate the clinic UID from the session data
def staff_clinic_uid(request):
    #Check if the user is authenticated
    if not request.session.get('staff_id'):
        return None, Response({'error': 'Authentication required.'}, status=401)

    #Check if the user has a clinic assigned to them
    clinic_raw = request.session.get('clinic_id')
    if not clinic_raw:
        return None, Response(
            {
                'error': (
                    'No clinic is assigned to your account.'
                ),
            },
            status=403,
        )
    #Convert the clinic UID to a UUID object
    try:
        return uuid.UUID(str(clinic_raw)), None
    except (ValueError, TypeError, AttributeError):
        return None, Response({'error': 'Invalid session.'}, status=400)

# Getter for the conversations for the clinic
@api_view(['GET'])
def get_conversations(request):
    clinic_uid, err = staff_clinic_uid(request)
    if err:
        return err

    #Get the conversations for the only for that clinic (uses the clinic_id)
    conversations = (
        Conversation.objects.select_related('customer')
        .filter(clinic_id=clinic_uid)
        .order_by('-last_message_datetime')
    )
    serializer = ConversationSerializer(conversations, many=True)
    return Response(serializer.data)

@api_view(['GET'])
def get_conversation_messages(request, conversation_id):
    #Validate the session and get the clinic UID
    clinic_uid, err = staff_clinic_uid(request)
    if err:
        return err

    try:
        conversation = Conversation.objects.select_related('customer').get(
            conversation_id=conversation_id
        )
    except Conversation.DoesNotExist:
        return Response({'error': 'Conversation not found.'}, status=404)

    # Same clinic only; conversations with no clinic are not visible to clinic staff.
    if conversation.clinic_id is None or conversation.clinic_id != clinic_uid:
        return Response(
            {'error': 'You do not have permission to view this conversation.'},
            status=403,
        )

    messages = Message.objects.filter(conversation=conversation).order_by(
        'message_timestamp'
    )

    conversation_data = ConversationSerializer(conversation).data
    messages_data = MessageSerializer(messages, many=True).data

    return Response({
        'conversation': conversation_data,
        'messages': messages_data,
    })

def get_db_connection():
    db = settings.DATABASES['default']
    return psycopg.connect(
        dbname=db['NAME'],
        user=db['USER'],
        password=db.get('PASSWORD', ''),
        host=db.get('HOST', 'localhost'),
        port=db.get('PORT', '5432'),
    )


def _require_staff_session(request):
    staff_id = request.session.get('staff_id')
    if not staff_id:
        return None, Response({'error': 'Authentication required.'}, status=status.HTTP_401_UNAUTHORIZED)
    return staff_id, None


@api_view(['GET'])
def get_conversations(request):
    conversations = Conversation.objects.select_related('customer').all().order_by('-last_message_datetime')
    serializer = ConversationSerializer(conversations, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def get_conversation_messages(request, conversation_id):
    try:
        conversation = Conversation.objects.select_related('customer').get(conversation_id=conversation_id)
    except Conversation.DoesNotExist:
        return Response({'error': 'Conversation not found.'}, status=404)

    messages = Message.objects.filter(conversation=conversation).order_by('message_timestamp')

    conversation_data = ConversationSerializer(conversation).data
    messages_data = MessageSerializer(messages, many=True).data

    return Response({
        'conversation': conversation_data,
        'messages': messages_data,
    })


@api_view(['GET'])
def conversation_stars_list(request):
    staff_id, err = _require_staff_session(request)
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
    staff_id, err = _require_staff_session(request)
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

        return Response(
            {'conversation_id': str(conversation_id), 'starred': starred},
            status=status.HTTP_200_OK
        )
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
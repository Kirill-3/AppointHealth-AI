from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Conversation
from django.conf import settings
from .serializers import ConversationSerializer
from .models import Message
from .serializers import MessageSerializer
import psycopg
from django.utils import timezone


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

@api_view(['PATCH'])
def update_conversation(request, conversation_id):
    try:
        conversation = Conversation.objects.select_related('customer').get(conversation_id=conversation_id)
    except Conversation.DoesNotExist:
        return Response({'error': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

    payload = request.data or {}

    allowed_statuses = {'active', 'closed'}
    now = timezone.now()

    old_status = conversation.status
    status_changed = False

    if 'status' in payload:
        new_status = payload.get('status')
        if new_status not in allowed_statuses:
            return Response(
                {'error': f'`status` must be one of {sorted(allowed_statuses)}.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if new_status != old_status:
            status_changed = True
            conversation.status = new_status

            if new_status == 'closed':
                conversation.end_datetime = conversation.end_datetime or now
                conversation.follow_up_message_sent = False
            else:  
                conversation.end_datetime = None
                conversation.follow_up_message_sent = True

    if 'follow_up_message_sent' in payload and not status_changed:
        follow_up = payload.get('follow_up_message_sent')
        if type(follow_up) is not bool:
            return Response(
                {'error': '`follow_up_message_sent` must be boolean.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        conversation.follow_up_message_sent = follow_up

    system_msg = None
    if status_changed:
        system_text = 'Staff opened the conversation' if conversation.status == 'active' else 'Staff closed the conversation'

        system_msg = Message.objects.create(
            conversation=conversation,
            message_timestamp=now,
            message_text=system_text,
            sender='system',
        )

        conversation.last_message_datetime = now

    conversation.save()

    return Response(
        {
            'conversation': ConversationSerializer(conversation).data,
            'system_message': MessageSerializer(system_msg).data if system_msg else None,
        },
        status=status.HTTP_200_OK,
    )

@api_view(['POST'])
def send_conversation_message(request, conversation_id):
    try:
        conversation = Conversation.objects.get(conversation_id=conversation_id)
    except Conversation.DoesNotExist:
        return Response({'error': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

    payload = request.data or {}
    message_text = (payload.get('message_text') or '').strip()
    sender = (payload.get('sender') or 'staff').strip()

    if not message_text:
        return Response({'error': '`message_text` is required.'}, status=status.HTTP_400_BAD_REQUEST)

    allowed_senders = {'staff', 'system', 'ai', 'customer'}
    if sender not in allowed_senders:
        return Response(
            {'error': f'`sender` must be one of {sorted(allowed_senders)}.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    now = timezone.now()

    created = []

    if conversation.status != 'active':
        opened_msg = Message.objects.create(
            conversation=conversation,
            message_timestamp=now,
            message_text='Staff opened the conversation',
            sender='system',
        )
        created.append(opened_msg)

        conversation.status = 'active'
        conversation.end_datetime = None
        conversation.follow_up_message_sent = True

    msg_time = timezone.now()
    msg = Message.objects.create(
        conversation=conversation,
        message_timestamp=msg_time,
        message_text=message_text,
        sender=sender,
    )
    created.append(msg)

    conversation.last_message_datetime = msg_time
    conversation.save()

    return Response(
        {
            'conversation': ConversationSerializer(conversation).data,
            'messages': MessageSerializer(created, many=True).data,
        },
        status=status.HTTP_201_CREATED,
    )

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
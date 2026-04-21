from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.throttling import UserRateThrottle
from rest_framework.response import Response
from rest_framework import status
from ..serializers import PatientDetailsSerializer
import threading
from ai.service import handle_simulated_ai_response

from ..models import Conversation, Message, ConversationEvent, Lead
from ..serializers import (
    ConversationSerializer,
    MessageSerializer,
    ConversationEventSerializer,
    PatientUpdateSerializer,
)
from .queries import require_clinic_staff

from django.db.models import OuterRef, Subquery
from ai.service import get_ai_response

class AiResponseThrottle(UserRateThrottle):
    scope = 'ai_response'

def ai_reply_handler(conversation, original_text):
    """
    Calls AI and saves the reply to the database
    - Background task run on a thread, to allow customer message to update in real time
    """
    try:
        reply_text = get_ai_response(original_text, conversation)
        if reply_text:
            Message.objects.create(
                conversation=conversation,
                message_timestamp=timezone.now(),
                message_text=reply_text,
                sender='ai'
            )

            conversation.last_message_datetime = timezone.now()
            conversation.save()

    except Exception as e:
        print(f"AI response failed: {e}")

@api_view(['GET'])
def get_conversations(request):
    _, clinic_id, err = require_clinic_staff(request)
    if err:
        return err

    last_message_text_sq = Subquery(
        Message.objects.filter(conversation=OuterRef('pk'))
        .order_by('-message_timestamp')
        .values('message_text')[:1]
    )

    conversations = (
        Conversation.objects.select_related('customer')
        .filter(clinic_id=clinic_id)
        .annotate(last_message_snippet=last_message_text_sq)
        .order_by('-last_message_datetime')
    )
    serializer = ConversationSerializer(conversations, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def get_conversation_messages(request, conversation_id):
    _, clinic_id, err = require_clinic_staff(request)
    if err:
        return err
    try:
        conversation = Conversation.objects.select_related('customer').get(conversation_id=conversation_id, clinic_id=clinic_id)
    except Conversation.DoesNotExist:
        return Response({'error': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

    msgs = Message.objects.filter(conversation=conversation).order_by('message_timestamp')
    events = ConversationEvent.objects.filter(conversation=conversation).order_by('event_timestamp')
    patient_data = PatientDetailsSerializer(conversation).data

    return Response(
        {
            'conversation': ConversationSerializer(conversation).data,
            'messages': MessageSerializer(msgs, many=True).data,
            'events': ConversationEventSerializer(events, many=True).data,
            'patient': patient_data,
            
        },
        status=status.HTTP_200_OK,
    )

@api_view(['PATCH'])
def update_patient_details(request, conversation_id):
    _, clinic_id, err = require_clinic_staff(request)
    if err:
        return err

    try:
        conversation = (
            Conversation.objects
            .select_related('customer')
            .get(conversation_id=conversation_id, clinic_id=clinic_id)
        )
    except Conversation.DoesNotExist:
        return Response({'error': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

    serializer = PatientUpdateSerializer(data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data

    customer = conversation.customer

    if 'name' in data:
        customer.customer_name = data['name'] or customer.customer_name
    if 'phone_number' in data:
        customer.phone_number = data['phone_number'] or None
    if 'customer_email' in data:
        customer.customer_email = data['customer_email'] or None
    if 'address' in data:
        customer.address = data['address'] or None
    if 'priority' in data:
        customer.priority = data['priority'] or None

    customer.save()

    if 'symptoms' in data:
        if conversation.lead:
            conversation.lead.qualifying_detail = data['symptoms'] or None
            conversation.lead.save()
        elif data['symptoms']:
            lead = Lead.objects.create(
                customer=customer,
                qualifying_detail=data['symptoms'],
            )
            conversation.lead = lead
            conversation.save(update_fields=['lead'])

    refreshed = (
        Conversation.objects
        .select_related('customer', 'lead')
        .get(conversation_id=conversation_id, clinic_id=clinic_id)
    )

    return Response(
        {
            'patient': PatientDetailsSerializer(refreshed).data,
        },
        status=status.HTTP_200_OK,
    )

@api_view(['PATCH'])
def update_conversation(request, conversation_id):
    _, clinic_id, err = require_clinic_staff(request)
    if err:
        return err
    try:
        conversation = Conversation.objects.get(conversation_id=conversation_id, clinic_id=clinic_id)
    except Conversation.DoesNotExist:
        return Response({'error': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

    payload = request.data or {}
    allowed_statuses = {'active', 'closed'}

    if 'status' not in payload:
        return Response({'error': '`status` is required.'}, status=status.HTTP_400_BAD_REQUEST)

    new_status = payload.get('status')
    if new_status not in allowed_statuses:
        return Response(
            {'error': f'`status` must be one of {sorted(allowed_statuses)}.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    old_status = conversation.status
    new_ai_enabled = payload.get('ai_enabled', conversation.ai_enabled)

    if new_status == conversation.status and new_ai_enabled == conversation.ai_enabled:
        return Response({'conversation': ConversationSerializer(conversation).data}, status=status.HTTP_200_OK)

    conversation.ai_enabled = new_ai_enabled

    now = timezone.now()

    conversation.status = new_status
    if new_status == 'closed':
        conversation.end_datetime = conversation.end_datetime or now
        conversation.follow_up_message_sent = False
    else:
        conversation.end_datetime = None
        conversation.follow_up_message_sent = True

    conversation.last_message_datetime = now
    conversation.save()

    ev = None
    if new_status != old_status:
        ev = ConversationEvent.objects.create(
            conversation=conversation,
            event_timestamp=now,
            event_type='opened' if new_status == 'active' else 'closed',
            actor_type='staff',
            actor_id=None,
        )

    return Response(
        {
            'conversation': ConversationSerializer(conversation).data,
            'event': ConversationEventSerializer(ev).data if ev else None,
        },
        status=status.HTTP_200_OK,
    )


@api_view(['POST'])
def send_conversation_message(request, conversation_id):
    _, clinic_id, err = require_clinic_staff(request)
    if err:
        return err
    try:
        conversation = Conversation.objects.get(conversation_id=conversation_id, clinic_id=clinic_id)
    except Conversation.DoesNotExist:
        return Response({'error': 'Conversation not found.'}, status=status.HTTP_404_NOT_FOUND)

    payload = request.data or {}
    message_text = (payload.get('message_text') or '').strip()
    sender = (payload.get('sender') or 'staff').strip()

    if not message_text:
        return Response({'error': '`message_text` is required.'}, status=status.HTTP_400_BAD_REQUEST)

    ai_triggered = conversation.ai_enabled and sender == 'customer'

    if ai_triggered:
        throttle = AiResponseThrottle()
        if not throttle.allow_request(request, view=None):
            return Response(
                {'error': 'AI response rate limit exceeded. Please wait before sending another message.'}, 
                status=status.HTTP_429_TOO_MANY_REQUESTS)

    now = timezone.now()
    opened_event = None

    # Auto-open if closed
    if conversation.status != 'active':
        conversation.status = 'active'
        conversation.end_datetime = None
        conversation.follow_up_message_sent = True

        opened_event = ConversationEvent.objects.create(
            conversation=conversation,
            event_timestamp=now,
            event_type='opened',
            actor_type='staff',
            actor_id=None,
        )

    msg = Message.objects.create(
        conversation=conversation,
        message_timestamp=timezone.now(),
        message_text=message_text,
        sender=sender,
    )


    # If AI is enabled, and a customer sent the message, get an AI response
    if ai_triggered:
        # Background thread to call AI. Allows message to be updated instantly
        print(f"AI Triggered for conversation {conversation.conversation_id} with message: {message_text}")
        threading.Thread(target=ai_reply_handler, args=(conversation, message_text)).start()

    # Mock AI response -- Wont pick up actual AI response as actual AI response is called from 'if ai_triggered' above.
    if sender == 'ai':
        print(f"Simulated AI response for conversation {conversation.customer_id}: {message_text}")
        handle_simulated_ai_response(message_text, conversation)

    conversation.last_message_datetime = msg.message_timestamp
    conversation.save()

    return Response(
        {
            'conversation': ConversationSerializer(conversation).data,
            'message': MessageSerializer(msg).data,
            'event': ConversationEventSerializer(opened_event).data if opened_event else None,
        },
        status=status.HTTP_201_CREATED,
    )
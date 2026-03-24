import uuid

from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Conversation
from .serializers import ConversationSerializer
from .models import Message
from .serializers import MessageSerializer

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
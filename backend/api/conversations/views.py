from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Conversation
from .serializers import ConversationSerializer
from .models import Message
from .serializers import MessageSerializer
from .serializers import PatientDetailsSerializer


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
    patient_data = PatientDetailsSerializer(conversation).data

    return Response({
        'conversation': conversation_data,
        'patient': patient_data,
        'messages': messages_data,
    })
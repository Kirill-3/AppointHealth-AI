from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Conversation
from .serializers import ConversationSerializer


@api_view(['GET'])
def get_conversations(request):
    conversations = Conversation.objects.select_related('customer').all().order_by('-last_message_datetime')
    serializer = ConversationSerializer(conversations, many=True)
    return Response(serializer.data)
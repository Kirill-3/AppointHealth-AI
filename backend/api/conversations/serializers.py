from rest_framework import serializers
from .models import Conversation
from .models import Message
from .models import ConversationEvent


class ConversationSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.customer_name', read_only=True)
    class Meta:
        model = Conversation
        fields = '__all__'

class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = '__all__'

class ConversationEventSerializer(serializers.ModelSerializer):
    conversation_id = serializers.UUIDField(source='conversation.conversation_id', read_only=True)

    class Meta:
        model = ConversationEvent
        fields = ['event_id', 'conversation_id', 'event_timestamp', 'event_type', 'actor_type', 'actor_id']
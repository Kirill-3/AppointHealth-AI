from rest_framework import serializers
from .models import Conversation, Message, ConversationEvent


class ConversationSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.customer_name', read_only=True)
    last_message_snippet = serializers.CharField(read_only=True, allow_blank=True, required=False) 
    class Meta:
        model = Conversation
        fields = '__all__'

class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = '__all__'

class PatientDetailsSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='customer.customer_name', read_only=True)
    phone_number = serializers.CharField(source='customer.phone_number', read_only=True)
    customer_email = serializers.CharField(source='customer.customer_email', read_only=True)
    address = serializers.CharField(source='customer.address', read_only=True)
    priority = serializers.CharField(source='customer.priority', read_only=True)
    symptoms = serializers.CharField(source='lead.qualifying_detail', read_only=True)

    class Meta:
        model = Conversation
        fields = ['name', 'phone_number', 'customer_email', 'address', 'priority', 'symptoms']

class PatientUpdateSerializer(serializers.Serializer):
    name = serializers.CharField(required=False, allow_blank=True, max_length=255)
    phone_number = serializers.CharField(required=False, allow_blank=True, max_length=20)
    customer_email = serializers.CharField(required=False, allow_blank=True, max_length=255)
    address = serializers.CharField(required=False, allow_blank=True, max_length=255)
    priority = serializers.CharField(required=False, allow_blank=True, max_length=20)
    symptoms = serializers.CharField(required=False, allow_blank=True)

    def validate_customer_email(self, value):
        return value.strip()

    def validate_phone_number(self, value):
        return value.strip()

    def validate_name(self, value):
        return value.strip()

    def validate_address(self, value):
        return value.strip()

    def validate_priority(self, value):
        return value.strip()

    def validate_symptoms(self, value):
        return value.strip()

class ConversationEventSerializer(serializers.ModelSerializer):
    conversation_id = serializers.UUIDField(source='conversation.conversation_id', read_only=True)

    class Meta:
        model = ConversationEvent
        fields = ['event_id', 'conversation_id', 'event_timestamp', 'event_type', 'actor_type', 'actor_id']

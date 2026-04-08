from django.db import models
import uuid

class Customer(models.Model):
    customer_id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    customer_name = models.CharField(max_length=255)
    phone_number = models.CharField(max_length=20, null=True, blank=True, unique=True)
    customer_email = models.CharField(max_length=255, null=True, blank=True, unique=True)
    address = models.CharField(max_length=255, null=True, blank=True)
    priority = models.CharField(max_length=20, null=True, blank=True)

    class Meta:
        db_table = 'customers'
        managed = False

class Lead(models.Model):
    lead_id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, db_column='customer_id')
    qualifying_detail = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'leads'
        managed = False

class Conversation(models.Model):
    conversation_id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE)
    lead = models.ForeignKey(Lead, on_delete=models.CASCADE, db_column='lead_id', null=True, blank=True,)
    contact_platform_id = models.UUIDField(null=True, blank=True)
    clinic_id = models.UUIDField(null=True, blank=True)
    follow_up_message_sent = models.BooleanField(default=False)
    start_datetime = models.DateTimeField()
    end_datetime = models.DateTimeField(null=True, blank=True)
    last_message_datetime = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=20)
    ai_enabled = models.BooleanField(default=True)

    class Meta:
        db_table = 'conversations'
        managed = False

class Message(models.Model):
    message_id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE)
    message_timestamp = models.DateTimeField()
    message_text = models.TextField()
    sender = models.CharField(max_length=20)

    class Meta:
        db_table = 'messages'
        managed = False
        ordering = ['message_timestamp']

class ConversationEvent(models.Model):
    event_id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    conversation = models.ForeignKey(
        Conversation,
        on_delete=models.CASCADE,
        db_column='conversation_id',
        related_name='events',
    )
    event_timestamp = models.DateTimeField()
    event_type = models.CharField(max_length=30)  # 'opened' | 'closed'
    actor_type = models.CharField(max_length=30, default='staff')
    actor_id = models.UUIDField(null=True, blank=True)

    class Meta:
        db_table = 'conversation_events'
        managed = False

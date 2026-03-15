from django.db import models
import uuid

class Conversation(models.Model):
    conversation_id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    customer_id = models.UUIDField()
    lead_id = models.UUIDField(null=True, blank=True)
    contact_platform_id = models.UUIDField(null=True, blank=True)
    clinic_id = models.UUIDField(null=True, blank=True)
    follow_up_message_sent = models.BooleanField(default=False)
    start_datetime = models.DateTimeField()
    end_datetime = models.DateTimeField(null=True, blank=True)
    last_message_datetime = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=20)

    class Meta:
        db_table = 'conversations'
        managed = False
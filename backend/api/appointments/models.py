import uuid
from django.db import models


class Appointment(models.Model):
    appointment_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    customer_id = models.UUIDField()
    clinic_id = models.UUIDField()
    appointment_type_id = models.UUIDField()

    staff_id = models.UUIDField(null=True)
    conversation_id = models.UUIDField(null=True)

    appointment_datetime = models.DateTimeField()

    reminder_sent = models.BooleanField(default=False)
    pushed_to_calendar = models.BooleanField(default=False)

    appointment_status = models.CharField(max_length=50)

    notes = models.TextField(null=True)

    class Meta:
        db_table = "appointments"
        managed = False
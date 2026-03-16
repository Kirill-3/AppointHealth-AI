import uuid
from django.db import models

class Clinic(models.Model):
    clinic_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    clinic_name = models.CharField(max_length=255, unique=True)
    address = models.CharField(max_length=255, unique=True)
    postcode = models.CharField(max_length=20, unique=True)

    class Meta:
        db_table = 'clinics'  # Use the existing table

    def __str__(self):
        return self.clinic_name
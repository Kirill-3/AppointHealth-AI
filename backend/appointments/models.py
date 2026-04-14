import uuid
from django.db import models
from clinic_info.models import Clinic, Staff


class Appointment(models.Model):
    appointment_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    clinic = models.ForeignKey(Clinic, on_delete=models.CASCADE, db_column="clinic_id")
    staff = models.ForeignKey(Staff, on_delete=models.SET_NULL, null=True, blank=True)

    patient_name = models.CharField(max_length=255)
    patient_email = models.CharField(max_length=255, null=True, blank=True)
    patient_phone = models.CharField(max_length=50, null=True, blank=True)

    start_time = models.DateTimeField()
    end_time = models.DateTimeField()

    notes = models.TextField(null=True, blank=True)

    status = models.CharField(
        max_length=50,
        default="booked",  
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "appointments"

    def __str__(self):
        return f"{self.patient_name} - {self.start_time}"
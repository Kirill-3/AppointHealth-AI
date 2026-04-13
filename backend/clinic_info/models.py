"""
Models for the clinic_info app.

This module defines the database models representing clinics and their detailed information.

Models:
- Clinic: Stores basic clinic information (ID and name).
- ClinicDetail: Stores detailed clinic information, including contact info, address, 
  operating hours, services, and social media links.

Notes:
- `managed = False` is set because these tables exist in the database already.
- UUID fields are used as primary keys for unique identification.
- ForeignKey relationships link ClinicDetail to Clinic.
"""
import uuid
from django.db import models


class Clinic(models.Model):
    clinic_id = models.UUIDField(primary_key=True)
    clinic_name = models.CharField(max_length=255)

    class Meta:
        db_table = "clinics"
        managed = False   

    def __str__(self):
        return self.clinic_name


class ClinicDetail(models.Model):
    detail_id = models.UUIDField(primary_key=True)
    clinic = models.OneToOneField(Clinic, on_delete=models.CASCADE, db_column="clinic_id")
    
    phone = models.CharField(max_length=50, null=True)
    email = models.CharField(max_length=100, null=True)
    website = models.CharField(max_length=200, null=True)
    street = models.CharField(max_length=255, null=True)
    city = models.CharField(max_length=100, null=True)
    postcode = models.CharField(max_length=20, null=True)
    country = models.CharField(max_length=100, null=True)

    operating_hours = models.JSONField(null=True)
    services = models.JSONField(null=True)
    social_media = models.JSONField(null=True)

    class Meta:
        db_table = "clinic_details"
        managed = False  

    def __str__(self):
        return str(self.detail_id)
    
"""Automation Emails Section"""
class AutomationEmail(models.Model):
    email_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    clinic = models.ForeignKey("Clinic", on_delete=models.CASCADE, db_column="clinic_id")
    template_key = models.CharField(max_length=100)
    template_name = models.CharField(max_length=255)
    subject = models.TextField()
    body = models.TextField()
    trigger_type = models.CharField(max_length=100, null=True, blank=True)
    trigger_offset_minutes = models.IntegerField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField()
    updated_at = models.DateTimeField()

    class Meta:
        db_table = "automation_emails"
        unique_together = ("clinic", "template_key")

class Role(models.Model):
    role_id = models.UUIDField(primary_key=True)
    role_name = models.CharField(max_length=255)

    class Meta:
        db_table = "roles"
        managed = False

    def __str__(self):
        return self.role_name


class Staff(models.Model):
    staff_id = models.UUIDField(primary_key=True)
    staff_name = models.CharField(max_length=255)

    clinic = models.ForeignKey(
        "Clinic",
        on_delete=models.CASCADE,
        db_column="clinic_id",
        null=True
    )

    role = models.ForeignKey(
        Role,
        on_delete=models.SET_NULL,
        db_column="role_id",
        null=True
    )

    staff_email = models.CharField(max_length=255, null=True)
    google_calendar_link = models.CharField(max_length=255, null=True, blank=True)
    class Meta:
        db_table = "staff"
        managed = False

    def __str__(self):
        return self.staff_name
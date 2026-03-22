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
    clinic = models.ForeignKey(Clinic, on_delete=models.CASCADE, db_column="clinic_id")
    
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
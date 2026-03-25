"""
Serializers for the clinic_info app.

This module defines serializers for the Clinic and ClinicDetail models, enabling
conversion between model instances and JSON representations for API responses.

Serializers:
- ClinicSerializer: Serializes all fields of the Clinic model.
- ClinicDetailSerializer: Serializes all fields of the ClinicDetail model and
  nests ClinicSerializer to include related clinic information.
- ClinicDetailUpdateSerializer:
  Used specifically for updating ClinicDetail records.
  Limits writable fields to contact details, location, operating hours,
  services, and social media, excluding clinic-related fields which are handled separately.
"""
from rest_framework import serializers
from .models import Clinic, ClinicDetail, AutomationEmail, Staff, Role

class ClinicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Clinic
        fields = "__all__"

class ClinicDetailSerializer(serializers.ModelSerializer):
    clinic = ClinicSerializer()

    class Meta:
        model = ClinicDetail
        fields = "__all__"

"""Automation Emails Section"""
class AutomationEmailSerializer(serializers.ModelSerializer):
    class Meta:
        model = AutomationEmail
        fields = "__all__"

class ClinicDetailUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClinicDetail
        fields = [
            "phone",
            "email",
            "website",
            "street",
            "city",
            "postcode",
            "country",
            "operating_hours",
            "services",
            "social_media",
        ]
class StaffSerializer(serializers.ModelSerializer):
    role_name = serializers.CharField(source="role.role_name", read_only=True)

    class Meta:
        model = Staff
        fields = [
            "staff_id",
            "staff_name",
            "role_name",
            "staff_email",
            "outlook_calendar_link",
        ]
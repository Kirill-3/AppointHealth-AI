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
import uuid

class ClinicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Clinic
        fields = "__all__"

class ClinicCardSerializer(serializers.Serializer):
    clinic_id = serializers.UUIDField()
    clinic_name = serializers.CharField()
    email = serializers.CharField(allow_null=True, required=False)
    phone = serializers.CharField(allow_null=True, required=False)
    city = serializers.CharField(allow_null=True, required=False)
    country = serializers.CharField(allow_null=True, required=False)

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
            "google_calendar_link",
        ]

from rest_framework import serializers
from .models import Staff, Role

class StaffUpdateSerializer(serializers.ModelSerializer):
    role_id = serializers.UUIDField(write_only=True, required=False)

    class Meta:
        model = Staff
        fields = [
            "staff_id",
            "staff_name",
            "staff_email",
            "google_calendar_link",
            "role_id",
        ]
        read_only_fields = ["staff_id"]

    def update(self, instance, validated_data):
        role_id = validated_data.pop("role_id", None)
        if role_id:
            try:
                role = Role.objects.get(role_id=role_id)
                instance.role = role
            except Role.DoesNotExist:
                raise serializers.ValidationError({"role_id": "Invalid role_id"})

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()
        return instance

class StaffCreateSerializer(serializers.ModelSerializer):
    role_id = serializers.UUIDField(write_only=True, required=False)
    clinic_id = serializers.UUIDField(write_only=True, required=True)
    google_calendar_link = serializers.CharField(
        required=False, allow_blank=True, allow_null=True
    )

    class Meta:
        model = Staff
        fields = [
            "staff_name",
            "staff_email",
            "google_calendar_link",
            "role_id",
            "clinic_id",
        ]

    def create(self, validated_data):
        role_id = validated_data.pop("role_id", None)
        clinic_id = validated_data.pop("clinic_id")

        role = None
        if role_id:
            try:
                role = Role.objects.get(role_id=role_id)
            except Role.DoesNotExist:
                raise serializers.ValidationError({"role_id": "Invalid role_id"})

        try:
            clinic = Clinic.objects.get(clinic_id=clinic_id)
        except Clinic.DoesNotExist:
            raise serializers.ValidationError({"clinic_id": "Invalid clinic_id"})

        staff = Staff.objects.create(
            staff_id=uuid.uuid4(),
            role=role,
            clinic=clinic,
            **validated_data
        )

        return staff
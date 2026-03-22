from rest_framework import serializers
from .models import Clinic, ClinicDetail

class ClinicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Clinic
        fields = "__all__"

class ClinicDetailSerializer(serializers.ModelSerializer):
    clinic = ClinicSerializer()

    class Meta:
        model = ClinicDetail
        fields = "__all__"
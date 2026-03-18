# clinic_details/serializers.py
from rest_framework import serializers
from .models import Clinic

class ClinicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Clinic
        fields = ['clinic_id', 'clinic_name', 'address', 'postcode']
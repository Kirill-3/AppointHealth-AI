from rest_framework import serializers


class AppointmentCreateSerializer(serializers.Serializer):
    customer_id = serializers.UUIDField()
    clinic_id = serializers.UUIDField()
    appointment_type_id = serializers.UUIDField()
    appointment_datetime = serializers.DateTimeField()

    appointment_status = serializers.CharField(required=False)

    staff_id = serializers.UUIDField(required=False)
    conversation_id = serializers.UUIDField(required=False)
    notes = serializers.CharField(required=False, allow_null=True)

class AppointmentRescheduleSerializer(serializers.Serializer):
    appointment_id = serializers.UUIDField()
    appointment_datetime = serializers.DateTimeField()
    notes = serializers.CharField(required=False, allow_null=True)


class AppointmentCancelSerializer(serializers.Serializer):
    appointment_id = serializers.UUIDField()
    notes = serializers.CharField(required=False, allow_null=True)

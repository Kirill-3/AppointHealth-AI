ALLOWED_STATUSES = {
    "cancelled",
    "rearranged",
    "going ahead",
    "no show",
    "completed"
}


def validate_appointment_payload(data):
    required_fields = [
        "customer_id",
        "clinic_id",
        "appointment_type_id",
        "appointment_datetime",
    ]

    for f in required_fields:
        if f not in data:
            raise ValueError(f"Missing field: {f}")

    status = data.get("appointment_status", "going ahead")

    if status not in ALLOWED_STATUSES:
        raise ValueError(f"Invalid status: {status}")

    return True
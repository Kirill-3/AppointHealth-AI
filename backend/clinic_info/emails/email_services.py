import logging
from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone

from clinic_info.models import AutomationEmail, SentAutomationEmail, Clinic, ClinicDetail
from api.conversations.models import Customer

# Used for debugging and tracking issues in production
logger = logging.getLogger(__name__)

# Fetches the correct email template for a clinic and event type
def get_email_template(clinic_id, template_key):
    return AutomationEmail.objects.get(
        clinic_id=clinic_id,
        template_key=template_key,
        is_active=True,
    )

# Retrieves the customer linked to the appointment 
def get_customer(customer_id):
    return Customer.objects.get(customer_id=customer_id)

# Retrieves basic clinic information
def get_clinic(clinic_id):
    return Clinic.objects.get(clinic_id=clinic_id)

# Retrieves extended clinic details
def get_clinic_detail(clinic_id):
    return ClinicDetail.objects.get(clinic_id=clinic_id)

# Builds a dictionary of dynamic values used to replace placeholders in templates this allows emails to be personalised with real appointment and clinic data
def build_context(appointment):
    customer = get_customer(appointment.customer_id)
    clinic = get_clinic(appointment.clinic_id)
    clinic_detail = get_clinic_detail(appointment.clinic_id)

    appointment_dt = appointment.appointment_datetime

    return {
        "patient_name": customer.customer_name or "Patient",
        "clinic_name": clinic.clinic_name,
        "appointment_datetime": appointment_dt.strftime("%d %B %Y at %H:%M"),
        "appointment_date": appointment_dt.strftime("%d %B %Y"),
        "appointment_time": appointment_dt.strftime("%H:%M"),
        "clinic_street": clinic_detail.street or "",
        "clinic_city": clinic_detail.city or "",
        "clinic_postcode": clinic_detail.postcode or "",
        "clinic_country": clinic_detail.country or "",
        "clinic_phone": clinic_detail.phone or "",
        "customer_email": customer.customer_email or "",
    }

# Replaces placeholders like {patient_name} with real values this is what turns a template into a real email
def render_text(template_text, context):
    return template_text.format(**context)

# Prevents duplicate emails being sent for the same appointment
def email_already_sent(appointment_id, template_key):
    return SentAutomationEmail.objects.filter(
        appointment_id=appointment_id,
        template_key=template_key,
        status="sent",
    ).exists()

# Stores a record of every email attempt
def create_email_log(
    appointment,
    template,
    recipient_email,
    subject,
    rendered_body,
    status="pending",
    error_message=None,
    sent_at=None,
):
    return SentAutomationEmail.objects.create(
        appointment_id=appointment.appointment_id,
        clinic_id=appointment.clinic_id,
        customer_id=appointment.customer_id,
        template=template,
        template_key=template.template_key,
        recipient_email=recipient_email,
        subject=subject,
        rendered_body=rendered_body,
        status=status,
        error_message=error_message,
        sent_at=sent_at,
        created_at=timezone.now(),
    )

# Main function responsible for sending automated emails handles template retrieval, rendering, duplicate prevention, and logging
def send_automation_email(appointment, template_key):
    if email_already_sent(appointment.appointment_id, template_key):
        logger.info(
            "Skipping duplicate email for appointment %s and template %s",
            appointment.appointment_id,
            template_key,
        )
        return None

    template = get_email_template(appointment.clinic_id, template_key)
    context = build_context(appointment)

    recipient_email = context["customer_email"]
    if not recipient_email:
        logger.warning(
            "No customer email found for appointment %s",
            appointment.appointment_id,
        )
        return create_email_log(
            appointment=appointment,
            template=template,
            recipient_email="",
            subject=template.subject,
            rendered_body=template.body,
            status="failed",
            error_message="Customer email is missing",
        )

    rendered_subject = render_text(template.subject, context)
    rendered_body = render_text(template.body, context)

    try:
        send_mail(
            subject=rendered_subject,
            message=rendered_body,
            from_email=getattr(settings, "DEFAULT_FROM_EMAIL", "noreply@appointhealthai.com"),
            recipient_list=[recipient_email],
            fail_silently=False,
        )

        return create_email_log(
            appointment=appointment,
            template=template,
            recipient_email=recipient_email,
            subject=rendered_subject,
            rendered_body=rendered_body,
            status="sent",
            sent_at=timezone.now(),
        )

    except Exception as exc:
        logger.exception(
            "Failed to send email for appointment %s with template %s",
            appointment.appointment_id,
            template_key,
        )

        return create_email_log(
            appointment=appointment,
            template=template,
            recipient_email=recipient_email,
            subject=rendered_subject,
            rendered_body=rendered_body,
            status="failed",
            error_message=str(exc),
        )
import logging
from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone

from clinic_info.models import AutomationEmail, SentAutomationEmail, Clinic
from api.conversations.models import Customer


logger = logging.getLogger(__name__)


def get_email_template(clinic_id, template_key):
    return AutomationEmail.objects.get(
        clinic_id=clinic_id,
        template_key=template_key,
        is_active=True,
    )


def get_customer(customer_id):
    return Customer.objects.get(customer_id=customer_id)


def get_clinic(clinic_id):
    return Clinic.objects.get(clinic_id=clinic_id)


def build_context(appointment):
    customer = get_customer(appointment.customer_id)
    clinic = get_clinic(appointment.clinic_id)

    appointment_dt = appointment.appointment_datetime

    return {
        "patient_name": customer.customer_name or "Patient",
        "clinic_name": clinic.clinic_name,
        "appointment_datetime": appointment_dt.strftime("%d %B %Y at %H:%M"),
        "appointment_date": appointment_dt.strftime("%d %B %Y"),
        "appointment_time": appointment_dt.strftime("%H:%M"),
        "customer_email": customer.customer_email or "",
    }


def render_text(template_text, context):
    return template_text.format(**context)


def email_already_sent(appointment_id, template_key):
    return SentAutomationEmail.objects.filter(
        appointment_id=appointment_id,
        template_key=template_key,
        status="sent",
    ).exists()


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
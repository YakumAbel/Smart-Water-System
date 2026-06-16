from django.db import transaction
from django.utils import timezone

from .models import (
    Notification,
    NotificationChannel,
    NotificationLog,
    NotificationStatus,
    NotificationTemplate,
    NotificationType,
)


def render_template(template_text, context):
    """
    Simple string formatter.

    Example:
    body = "Hello {tenant_name}, your bill is {amount}"
    context = {"tenant_name": "Mary", "amount": "500.00"}
    """
    if not template_text:
        return ""

    try:
        return template_text.format(**context)
    except KeyError:
        # If a placeholder is missing, return unrendered template.
        return template_text


def get_template(landlord, notification_type, channel):
    """
    First try landlord template.
    If none exists, try global template.
    """

    template = NotificationTemplate.objects.filter(
        landlord=landlord,
        notification_type=notification_type,
        channel=channel,
        is_active=True,
    ).first()

    if template:
        return template

    return NotificationTemplate.objects.filter(
        landlord__isnull=True,
        notification_type=notification_type,
        channel=channel,
        is_active=True,
    ).first()


@transaction.atomic
def create_notification(
    landlord=None,
    tenant=None,
    user=None,
    notification_type=NotificationType.GENERAL,
    channel=NotificationChannel.IN_APP,
    subject=None,
    message=None,
    context=None,
    bill=None,
    payment=None,
    penalty=None,
    invoice=None,
    receipt=None,
    metadata=None,
):
    context = context or {}

    template = get_template(
        landlord=landlord,
        notification_type=notification_type,
        channel=channel,
    )

    if template:
        subject = render_template(template.subject, context)
        message = render_template(template.body, context)

    if not message:
        raise ValueError("Notification message is required.")

    recipient_phone = None
    recipient_email = None

    if tenant:
        recipient_phone = tenant.phone_number
        recipient_email = tenant.email

    if user:
        recipient_phone = recipient_phone or user.phone_number
        recipient_email = recipient_email or user.email

    notification = Notification.objects.create(
        landlord=landlord,
        tenant=tenant,
        user=user,
        notification_type=notification_type,
        channel=channel,
        subject=subject,
        message=message,
        bill=bill,
        payment=payment,
        penalty=penalty,
        invoice=invoice,
        receipt=receipt,
        recipient_phone=recipient_phone,
        recipient_email=recipient_email,
        metadata=metadata or context,
    )

    NotificationLog.objects.create(
        notification=notification,
        status=NotificationStatus.PENDING,
        message="Notification created.",
    )

    return notification


@transaction.atomic
def fake_send_notification(notification):
    """
    Temporary sender.

    Later we will replace this with:
    - WhatsApp API
    - SMS gateway
    - Email gateway
    - Push notifications
    """

    notification.status = NotificationStatus.SENT
    notification.sent_at = timezone.now()
    notification.error_message = None
    notification.save(
        update_fields=[
            "status",
            "sent_at",
            "error_message",
        ]
    )

    NotificationLog.objects.create(
        notification=notification,
        status=NotificationStatus.SENT,
        message=f"Notification marked as sent via {notification.channel}.",
    )

    return notification


@transaction.atomic
def mark_notification_failed(notification, error_message):
    notification.status = NotificationStatus.FAILED
    notification.error_message = error_message
    notification.save(
        update_fields=[
            "status",
            "error_message",
        ]
    )

    NotificationLog.objects.create(
        notification=notification,
        status=NotificationStatus.FAILED,
        message=error_message,
    )

    return notification


def notify_bill_generated(bill, channel=NotificationChannel.IN_APP):
    tenant = bill.tenant

    return create_notification(
        landlord=bill.landlord,
        tenant=tenant,
        user=tenant.user,
        notification_type=NotificationType.BILL_GENERATED,
        channel=channel,
        subject=f"New Water Bill #{bill.id}",
        message=(
            f"Dear {tenant.full_name}, your water bill for "
            f"{bill.billing_period.name} is {bill.total_amount}. "
            f"Balance due: {bill.balance}."
        ),
        context={
            "tenant_name": tenant.full_name,
            "bill_id": bill.id,
            "billing_period": bill.billing_period.name,
            "total_amount": bill.total_amount,
            "balance": bill.balance,
            "due_date": bill.due_date,
        },
        bill=bill,
    )


def notify_payment_received(payment, channel=NotificationChannel.IN_APP):
    tenant = payment.tenant

    return create_notification(
        landlord=payment.landlord,
        tenant=tenant,
        user=tenant.user,
        notification_type=NotificationType.PAYMENT_RECEIVED,
        channel=channel,
        subject=f"Payment Received #{payment.id}",
        message=(
            f"Dear {tenant.full_name}, we received your payment of "
            f"{payment.amount}. Reference: {payment.reference or payment.id}."
        ),
        context={
            "tenant_name": tenant.full_name,
            "payment_id": payment.id,
            "amount": payment.amount,
            "reference": payment.reference,
            "payment_method": payment.payment_method,
        },
        payment=payment,
    )


def notify_penalty_applied(penalty, channel=NotificationChannel.IN_APP):
    bill = penalty.bill
    tenant = bill.tenant

    return create_notification(
        landlord=penalty.landlord,
        tenant=tenant,
        user=tenant.user,
        notification_type=NotificationType.PENALTY_APPLIED,
        channel=channel,
        subject=f"Penalty Applied to Bill #{bill.id}",
        message=(
            f"Dear {tenant.full_name}, a penalty of {penalty.amount} "
            f"has been applied to your bill #{bill.id}. "
            f"New balance: {bill.balance}."
        ),
        context={
            "tenant_name": tenant.full_name,
            "bill_id": bill.id,
            "penalty_amount": penalty.amount,
            "balance": bill.balance,
            "rule_name": penalty.rule.name,
        },
        bill=bill,
        penalty=penalty,
    )


def notify_invoice_issued(invoice, channel=NotificationChannel.IN_APP):
    tenant = invoice.tenant

    return create_notification(
        landlord=invoice.landlord,
        tenant=tenant,
        user=tenant.user,
        notification_type=NotificationType.INVOICE_ISSUED,
        channel=channel,
        subject=f"Invoice Issued {invoice.invoice_number}",
        message=(
            f"Dear {tenant.full_name}, invoice {invoice.invoice_number} "
            f"has been issued for bill #{invoice.bill.id}. "
            f"Amount due: {invoice.bill.balance}."
        ),
        context={
            "tenant_name": tenant.full_name,
            "invoice_number": invoice.invoice_number,
            "bill_id": invoice.bill.id,
            "amount_due": invoice.bill.balance,
            "due_date": invoice.due_date,
        },
        bill=invoice.bill,
        invoice=invoice,
    )


def notify_receipt_issued(receipt, channel=NotificationChannel.IN_APP):
    tenant = receipt.tenant

    return create_notification(
        landlord=receipt.landlord,
        tenant=tenant,
        user=tenant.user,
        notification_type=NotificationType.RECEIPT_ISSUED,
        channel=channel,
        subject=f"Receipt Issued {receipt.receipt_number}",
        message=(
            f"Dear {tenant.full_name}, receipt {receipt.receipt_number} "
            f"has been issued for payment of {receipt.amount}."
        ),
        context={
            "tenant_name": tenant.full_name,
            "receipt_number": receipt.receipt_number,
            "amount": receipt.amount,
            "payment_id": receipt.payment.id,
        },
        payment=receipt.payment,
        receipt=receipt,
        bill=receipt.bill,
    )

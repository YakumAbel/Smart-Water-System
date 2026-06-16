from django.conf import settings
from django.db import models


class NotificationChannel(models.TextChoices):
    IN_APP = "IN_APP", "In App"
    SMS = "SMS", "SMS"
    WHATSAPP = "WHATSAPP", "WhatsApp"
    EMAIL = "EMAIL", "Email"


class NotificationType(models.TextChoices):
    GENERAL = "GENERAL", "General"
    BILL_GENERATED = "BILL_GENERATED", "Bill Generated"
    BILL_REMINDER = "BILL_REMINDER", "Bill Reminder"
    PAYMENT_RECEIVED = "PAYMENT_RECEIVED", "Payment Received"
    PENALTY_APPLIED = "PENALTY_APPLIED", "Penalty Applied"
    INVOICE_ISSUED = "INVOICE_ISSUED", "Invoice Issued"
    RECEIPT_ISSUED = "RECEIPT_ISSUED", "Receipt Issued"
    WALLET_TOPUP = "WALLET_TOPUP", "Wallet Top-up"


class NotificationStatus(models.TextChoices):
    PENDING = "PENDING", "Pending"
    SENT = "SENT", "Sent"
    FAILED = "FAILED", "Failed"
    CANCELLED = "CANCELLED", "Cancelled"


class NotificationTemplate(models.Model):
    landlord = models.ForeignKey(
        "landlords.Landlord",
        on_delete=models.CASCADE,
        related_name="notification_templates",
        blank=True,
        null=True,
        help_text="If blank, this is a global/admin template.",
    )

    name = models.CharField(max_length=150)
    notification_type = models.CharField(
        max_length=50,
        choices=NotificationType.choices,
    )
    channel = models.CharField(
        max_length=30,
        choices=NotificationChannel.choices,
        default=NotificationChannel.IN_APP,
    )

    subject = models.CharField(
        max_length=255,
        blank=True,
        null=True,
    )
    body = models.TextField(
        help_text="Use placeholders like {tenant_name}, {amount}, {bill_id}.",
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("landlord", "name", "channel")
        ordering = ["-created_at"]

    def __str__(self):
        owner = self.landlord.business_name if self.landlord else "GLOBAL"
        return f"{owner} - {self.name} - {self.channel}"


class Notification(models.Model):
    landlord = models.ForeignKey(
        "landlords.Landlord",
        on_delete=models.CASCADE,
        related_name="notifications",
        blank=True,
        null=True,
    )
    tenant = models.ForeignKey(
        "tenants.Tenant",
        on_delete=models.CASCADE,
        related_name="notifications",
        blank=True,
        null=True,
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
        blank=True,
        null=True,
    )

    notification_type = models.CharField(
        max_length=50,
        choices=NotificationType.choices,
        default=NotificationType.GENERAL,
    )
    channel = models.CharField(
        max_length=30,
        choices=NotificationChannel.choices,
        default=NotificationChannel.IN_APP,
    )

    subject = models.CharField(
        max_length=255,
        blank=True,
        null=True,
    )
    message = models.TextField()

    status = models.CharField(
        max_length=30,
        choices=NotificationStatus.choices,
        default=NotificationStatus.PENDING,
    )

    # Optional links to system records
    bill = models.ForeignKey(
        "billing.Bill",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="notifications",
    )
    payment = models.ForeignKey(
        "payments.Payment",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="notifications",
    )
    penalty = models.ForeignKey(
        "billing.Penalty",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="notifications",
    )
    invoice = models.ForeignKey(
        "billing.Invoice",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="notifications",
    )
    receipt = models.ForeignKey(
        "payments.Receipt",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="notifications",
    )

    recipient_phone = models.CharField(
        max_length=30,
        blank=True,
        null=True,
    )
    recipient_email = models.EmailField(
        blank=True,
        null=True,
    )

    metadata = models.JSONField(
        blank=True,
        null=True,
    )

    sent_at = models.DateTimeField(
        blank=True,
        null=True,
    )
    error_message = models.TextField(
        blank=True,
        null=True,
    )

    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.notification_type} - {self.status}"


class NotificationLog(models.Model):
    notification = models.ForeignKey(
        Notification,
        on_delete=models.CASCADE,
        related_name="logs",
    )
    status = models.CharField(
        max_length=30,
        choices=NotificationStatus.choices,
    )
    message = models.TextField(
        blank=True,
        null=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.notification} - {self.status}"

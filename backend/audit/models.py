from django.conf import settings
from django.db import models


class AuditAction(models.TextChoices):
    CREATE = "CREATE", "Create"
    UPDATE = "UPDATE", "Update"
    DELETE = "DELETE", "Delete"
    LOGIN = "LOGIN", "Login"
    LOGOUT = "LOGOUT", "Logout"

    GENERATE_BILLS = "GENERATE_BILLS", "Generate Bills"
    WALLET_TOPUP = "WALLET_TOPUP", "Wallet Top-up"
    BILL_PAYMENT = "BILL_PAYMENT", "Bill Payment"
    APPLY_PENALTIES = "APPLY_PENALTIES", "Apply Penalties"
    CREATE_INVOICE = "CREATE_INVOICE", "Create Invoice"
    CREATE_RECEIPT = "CREATE_RECEIPT", "Create Receipt"
    SEND_NOTIFICATION = "SEND_NOTIFICATION", "Send Notification"
    OTHER = "OTHER", "Other"


class AuditLog(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="audit_logs",
    )

    landlord = models.ForeignKey(
        "landlords.Landlord",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="audit_logs",
    )

    action = models.CharField(
        max_length=50,
        choices=AuditAction.choices,
    )

    description = models.TextField()

    app_label = models.CharField(
        max_length=100,
        blank=True,
        null=True,
    )
    model_name = models.CharField(
        max_length=100,
        blank=True,
        null=True,
    )
    object_id = models.CharField(
        max_length=100,
        blank=True,
        null=True,
    )
    object_repr = models.CharField(
        max_length=255,
        blank=True,
        null=True,
    )

    ip_address = models.GenericIPAddressField(
        blank=True,
        null=True,
    )
    user_agent = models.TextField(
        blank=True,
        null=True,
    )
    request_method = models.CharField(
        max_length=10,
        blank=True,
        null=True,
    )
    request_path = models.CharField(
        max_length=500,
        blank=True,
        null=True,
    )

    metadata = models.JSONField(
        blank=True,
        null=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        username = self.user.username if self.user else "System"
        return f"{username} - {self.action} - {self.created_at}"
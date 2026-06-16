from django.conf import settings
from django.db import models


class PaymentType(models.TextChoices):
    WALLET_TOPUP = "WALLET_TOPUP", "Wallet Top-up"
    BILL_PAYMENT = "BILL_PAYMENT", "Bill Payment"


class PaymentMethod(models.TextChoices):
    CASH = "CASH", "Cash"
    MOBILE_MONEY = "MOBILE_MONEY", "Mobile Money"
    BANK_TRANSFER = "BANK_TRANSFER", "Bank Transfer"
    CARD = "CARD", "Card"
    WALLET = "WALLET", "Wallet"


class PaymentStatus(models.TextChoices):
    PENDING = "PENDING", "Pending"
    COMPLETED = "COMPLETED", "Completed"
    FAILED = "FAILED", "Failed"
    CANCELLED = "CANCELLED", "Cancelled"


class Payment(models.Model):
    landlord = models.ForeignKey(
        "landlords.Landlord",
        on_delete=models.CASCADE,
        related_name="payments",
    )
    tenant = models.ForeignKey(
        "tenants.Tenant",
        on_delete=models.CASCADE,
        related_name="payments",
    )
    bill = models.ForeignKey(
        "billing.Bill",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="payments",
    )
    wallet_transaction = models.ForeignKey(
        "wallets.WalletTransaction",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="payments",
    )

    payment_type = models.CharField(
        max_length=30,
        choices=PaymentType.choices,
    )
    payment_method = models.CharField(
        max_length=30,
        choices=PaymentMethod.choices,
    )
    status = models.CharField(
        max_length=30,
        choices=PaymentStatus.choices,
        default=PaymentStatus.COMPLETED,
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )

    reference = models.CharField(
        max_length=100,
        blank=True,
        null=True,
    )
    notes = models.TextField(
        blank=True,
        null=True,
    )

    recorded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="recorded_payments",
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.payment_type} - {self.tenant.full_name} - {self.amount}"
    
class ReceiptStatus(models.TextChoices):
    ISSUED = "ISSUED", "Issued"
    CANCELLED = "CANCELLED", "Cancelled"


class Receipt(models.Model):
    landlord = models.ForeignKey(
        "landlords.Landlord",
        on_delete=models.CASCADE,
        related_name="receipts",
    )
    tenant = models.ForeignKey(
        "tenants.Tenant",
        on_delete=models.CASCADE,
        related_name="receipts",
    )
    payment = models.OneToOneField(
        Payment,
        on_delete=models.CASCADE,
        related_name="receipt",
    )
    bill = models.ForeignKey(
        "billing.Bill",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="receipts",
    )

    receipt_number = models.CharField(
        max_length=100,
        unique=True,
        blank=True,
        null=True,
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )

    status = models.CharField(
        max_length=30,
        choices=ReceiptStatus.choices,
        default=ReceiptStatus.ISSUED,
    )

    notes = models.TextField(blank=True, null=True)

    issued_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-issued_at"]

    def __str__(self):
        return self.receipt_number or f"Receipt for Payment #{self.payment.id}"
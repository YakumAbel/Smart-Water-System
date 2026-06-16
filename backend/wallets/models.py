from decimal import Decimal

from django.db import models


class TenantWallet(models.Model):
    tenant = models.OneToOneField(
        "tenants.Tenant",
        on_delete=models.CASCADE,
        related_name="wallet",
    )
    balance = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00"),
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def credit(self, amount):
        self.balance += amount
        self.save(update_fields=["balance", "updated_at"])

    def debit(self, amount):
        if amount > self.balance:
            raise ValueError("Insufficient wallet balance.")
        self.balance -= amount
        self.save(update_fields=["balance", "updated_at"])

    def __str__(self):
        return f"{self.tenant.full_name} Wallet"


class WalletTransactionType(models.TextChoices):
    CREDIT = "CREDIT", "Credit"
    DEBIT = "DEBIT", "Debit"
    REFUND = "REFUND", "Refund"
    BILL_DEDUCTION = "BILL_DEDUCTION", "Bill Deduction"


class WalletTransaction(models.Model):
    wallet = models.ForeignKey(
        TenantWallet,
        on_delete=models.CASCADE,
        related_name="transactions",
    )
    transaction_type = models.CharField(
        max_length=30,
        choices=WalletTransactionType.choices,
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    description = models.TextField(blank=True, null=True)

    reference = models.CharField(max_length=100, blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.transaction_type} - {self.amount}"
from decimal import Decimal

from django.db import models
from django.utils import timezone


class BillingCategory(models.Model):
    name = models.CharField(
        max_length=100,
        unique=True,
    )
    description = models.TextField(
        blank=True,
        null=True,
    )

    water_tariff_per_unit = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00"),
    )
    fixed_charge = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00"),
    )
    service_fee = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00"),
    )
    vat_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal("0.00"),
    )
    penalty_default_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal("0.00"),
    )

    is_active = models.BooleanField(
        default=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        verbose_name_plural = "Billing Categories"

    def __str__(self):
        return self.name


class LandlordBillingCategory(models.Model):
    landlord = models.ForeignKey(
        "landlords.Landlord",
        on_delete=models.CASCADE,
        related_name="category_assignments",
    )
    category = models.ForeignKey(
        BillingCategory,
        on_delete=models.CASCADE,
        related_name="landlord_assignments",
    )

    is_active = models.BooleanField(
        default=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        unique_together = ("landlord", "category")
        verbose_name_plural = "Landlord Billing Categories"

    def __str__(self):
        return f"{self.landlord.business_name} - {self.category.name}"


class BillingPeriodStatus(models.TextChoices):
    DRAFT = "DRAFT", "Draft"
    OPEN = "OPEN", "Open"
    CLOSED = "CLOSED", "Closed"
    PROCESSED = "PROCESSED", "Processed"


class BillingPeriod(models.Model):
    landlord = models.ForeignKey(
        "landlords.Landlord",
        on_delete=models.CASCADE,
        related_name="billing_periods",
    )
    name = models.CharField(
        max_length=100,
    )

    start_date = models.DateField()
    end_date = models.DateField()
    due_date = models.DateField()

    status = models.CharField(
        max_length=20,
        choices=BillingPeriodStatus.choices,
        default=BillingPeriodStatus.DRAFT,
    )

    opened_at = models.DateTimeField(
        blank=True,
        null=True,
    )
    closed_at = models.DateTimeField(
        blank=True,
        null=True,
    )
    processed_at = models.DateTimeField(
        blank=True,
        null=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        unique_together = ("landlord", "name")
        ordering = ["-start_date", "-created_at"]

    def open_period(self):
        self.status = BillingPeriodStatus.OPEN
        self.opened_at = timezone.now()
        self.save(
            update_fields=[
                "status",
                "opened_at",
            ]
        )

    def close_period(self):
        self.status = BillingPeriodStatus.CLOSED
        self.closed_at = timezone.now()
        self.save(
            update_fields=[
                "status",
                "closed_at",
            ]
        )

    def mark_processed(self):
        self.status = BillingPeriodStatus.PROCESSED
        self.processed_at = timezone.now()
        self.save(
            update_fields=[
                "status",
                "processed_at",
            ]
        )
    
    def mark_processed(self):
        self.status = BillingPeriodStatus.PROCESSED
        self.processed_at = timezone.now()
        self.save(update_fields=["status", "processed_at"])

    def __str__(self):
        return f"{self.landlord.business_name} - {self.name}"
class BillStatus(models.TextChoices):
    UNPAID = "UNPAID", "Unpaid"
    PARTIALLY_PAID = "PARTIALLY_PAID", "Partially Paid"
    PAID = "PAID", "Paid"
    OVERDUE = "OVERDUE", "Overdue"
    CANCELLED = "CANCELLED", "Cancelled"


class Bill(models.Model):
    landlord = models.ForeignKey(
        "landlords.Landlord",
        on_delete=models.CASCADE,
        related_name="bills",
    )
    tenant = models.ForeignKey(
        "tenants.Tenant",
        on_delete=models.CASCADE,
        related_name="bills",
    )
    billing_period = models.ForeignKey(
        BillingPeriod,
        on_delete=models.CASCADE,
        related_name="bills",
    )
    meter = models.ForeignKey(
        "meters.Meter",
        on_delete=models.PROTECT,
        related_name="bills",
    )
    reading = models.OneToOneField(
        "meters.MeterReading",
        on_delete=models.PROTECT,
        related_name="bill",
    )

    consumption = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )
    water_charge = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )
    fixed_charge = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )
    service_fee = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )
    vat_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )
    penalty_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00"),
    )

    total_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )
    amount_paid = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00"),
    )
    balance = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )

    due_date = models.DateField()

    status = models.CharField(
        max_length=30,
        choices=BillStatus.choices,
        default=BillStatus.UNPAID,
    )

    generated_at = models.DateTimeField(
        auto_now_add=True,
    )
    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        unique_together = ("tenant", "billing_period", "meter")
        ordering = ["-generated_at"]

    def __str__(self):
        return f"{self.tenant.full_name} - {self.billing_period.name}"
class PenaltyType(models.TextChoices):
    FIXED = "FIXED", "Fixed Amount"
    PERCENTAGE = "PERCENTAGE", "Percentage"


class PenaltyRule(models.Model):
    landlord = models.ForeignKey(
        "landlords.Landlord",
        on_delete=models.CASCADE,
        related_name="penalty_rules",
    )

    name = models.CharField(
        max_length=100,
    )
    penalty_type = models.CharField(
        max_length=30,
        choices=PenaltyType.choices,
    )

    fixed_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00"),
    )
    percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal("0.00"),
    )

    grace_days = models.PositiveIntegerField(
        default=0,
        help_text="Number of days after due date before penalty applies.",
    )

    is_recurring = models.BooleanField(
        default=False,
        help_text="If enabled, penalty can be applied repeatedly.",
    )
    recurrence_days = models.PositiveIntegerField(
        default=30,
        help_text="Number of days between recurring penalties.",
    )

    is_active = models.BooleanField(
        default=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )
    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        unique_together = ("landlord", "name")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.landlord.business_name} - {self.name}"


class Penalty(models.Model):
    landlord = models.ForeignKey(
        "landlords.Landlord",
        on_delete=models.CASCADE,
        related_name="penalties",
    )
    bill = models.ForeignKey(
        Bill,
        on_delete=models.CASCADE,
        related_name="penalties",
    )
    rule = models.ForeignKey(
        PenaltyRule,
        on_delete=models.PROTECT,
        related_name="penalties",
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )
    description = models.TextField(
        blank=True,
        null=True,
    )

    applied_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        ordering = ["-applied_at"]

    def __str__(self):
        return f"{self.bill} - {self.amount}"
    
class InvoiceStatus(models.TextChoices):
    ISSUED = "ISSUED", "Issued"
    CANCELLED = "CANCELLED", "Cancelled"


class Invoice(models.Model):
    landlord = models.ForeignKey(
        "landlords.Landlord",
        on_delete=models.CASCADE,
        related_name="invoices",
    )
    tenant = models.ForeignKey(
        "tenants.Tenant",
        on_delete=models.CASCADE,
        related_name="invoices",
    )
    bill = models.OneToOneField(
        Bill,
        on_delete=models.CASCADE,
        related_name="invoice",
    )

    invoice_number = models.CharField(
        max_length=100,
        unique=True,
        blank=True,
        null=True,
    )

    issue_date = models.DateField(auto_now_add=True)
    due_date = models.DateField()

    status = models.CharField(
        max_length=30,
        choices=InvoiceStatus.choices,
        default=InvoiceStatus.ISSUED,
    )

    notes = models.TextField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.invoice_number or f"Invoice for Bill #{self.bill.id}"
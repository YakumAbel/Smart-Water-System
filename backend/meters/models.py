from decimal import Decimal

from django.conf import settings
from django.db import models


class MeterType(models.TextChoices):
    PREPAID = "PREPAID", "Prepaid"
    POSTPAID = "POSTPAID", "Postpaid"


class MeterStatus(models.TextChoices):
    AVAILABLE = "AVAILABLE", "Available"
    ASSIGNED = "ASSIGNED", "Assigned"
    FAULTY = "FAULTY", "Faulty"
    INACTIVE = "INACTIVE", "Inactive"
    SUSPENDED = "SUSPENDED", "Suspended"


class Meter(models.Model):
    landlord = models.ForeignKey(
        "landlords.Landlord",
        on_delete=models.CASCADE,
        related_name="meters",
    )
    meter_number = models.CharField(
        max_length=100,
        unique=True,
    )
    meter_type = models.CharField(
        max_length=20,
        choices=MeterType.choices,
        default=MeterType.POSTPAID,
    )
    status = models.CharField(
        max_length=30,
        choices=MeterStatus.choices,
        default=MeterStatus.AVAILABLE,
    )

    property = models.ForeignKey(
        "properties.Property",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="meters",
    )
    zone = models.ForeignKey(
        "properties.Zone",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="meters",
    )
    unit = models.OneToOneField(
        "properties.Unit",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="meter",
    )
    tenant = models.OneToOneField(
        "tenants.Tenant",
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="meter",
    )

    installation_date = models.DateField(
        blank=True,
        null=True,
    )
    last_reading = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00"),
    )

    latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        blank=True,
        null=True,
    )
    longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        blank=True,
        null=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )
    updated_at = models.DateTimeField(
        auto_now=True,
    )

    def assign_status(self):
        if self.tenant:
            self.status = MeterStatus.ASSIGNED
        else:
            self.status = MeterStatus.AVAILABLE

    def __str__(self):
        return self.meter_number


class MeterReaderStatus(models.TextChoices):
    ACTIVE = "ACTIVE", "Active"
    INACTIVE = "INACTIVE", "Inactive"
    SUSPENDED = "SUSPENDED", "Suspended"


class MeterReaderProfile(models.Model):
    landlord = models.ForeignKey(
        "landlords.Landlord",
        on_delete=models.CASCADE,
        related_name="meter_readers",
    )
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="meter_reader_profile",
    )

    full_name = models.CharField(
        max_length=255,
    )
    phone_number = models.CharField(
        max_length=30,
    )
    email = models.EmailField(
        blank=True,
        null=True,
    )

    status = models.CharField(
        max_length=30,
        choices=MeterReaderStatus.choices,
        default=MeterReaderStatus.ACTIVE,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    def is_active_reader(self):
        return self.status == MeterReaderStatus.ACTIVE

    def __str__(self):
        return self.full_name


class MeterReaderAssignment(models.Model):
    meter_reader = models.ForeignKey(
        MeterReaderProfile,
        on_delete=models.CASCADE,
        related_name="assignments",
    )
    meter = models.ForeignKey(
        Meter,
        on_delete=models.CASCADE,
        related_name="reader_assignments",
    )
    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="meter_reader_assignments_created",
    )

    assigned_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        unique_together = ("meter_reader", "meter")

    def __str__(self):
        return f"{self.meter_reader.full_name} - {self.meter.meter_number}"


class MeterReading(models.Model):
    billing_period = models.ForeignKey(
        "billing.BillingPeriod",
        on_delete=models.CASCADE,
        related_name="readings",
    )
    meter = models.ForeignKey(
        Meter,
        on_delete=models.CASCADE,
        related_name="readings",
    )
    tenant = models.ForeignKey(
        "tenants.Tenant",
        on_delete=models.CASCADE,
        related_name="meter_readings",
    )
    submitted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="submitted_meter_readings",
    )

    previous_reading = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )
    current_reading = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )
    consumption = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )

    photo = models.ImageField(
        upload_to="meter_readings/",
        blank=True,
        null=True,
    )
    anomaly_note = models.TextField(
        blank=True,
        null=True,
    )
    is_flagged = models.BooleanField(
        default=False,
    )

    submitted_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        unique_together = ("billing_period", "meter")
        ordering = ["-submitted_at"]

    def __str__(self):
        return f"{self.meter.meter_number} - {self.billing_period.name}"
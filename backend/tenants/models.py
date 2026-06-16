from django.db import models

from django.conf import settings
from django.db import models


class TenantStatus(models.TextChoices):
    ACTIVE = "ACTIVE", "Active"
    SUSPENDED = "SUSPENDED", "Suspended"
    DISCONNECTED = "DISCONNECTED", "Disconnected"
    MOVED_OUT = "MOVED_OUT", "Moved Out"


class Tenant(models.Model):
    landlord = models.ForeignKey(
        "landlords.Landlord",
        on_delete=models.CASCADE,
        related_name="tenants",
    )
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="tenant_profile",
    )
    category = models.ForeignKey(
        "billing.BillingCategory",
        on_delete=models.PROTECT,
        related_name="tenants",
    )

    full_name = models.CharField(max_length=255)
    phone_number = models.CharField(max_length=30)
    email = models.EmailField(blank=True, null=True)

    status = models.CharField(
        max_length=30,
        choices=TenantStatus.choices,
        default=TenantStatus.ACTIVE,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def is_active_tenant(self):
        return self.status == TenantStatus.ACTIVE

    def __str__(self):
        return self.full_name
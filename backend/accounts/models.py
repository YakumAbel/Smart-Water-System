from django.contrib.auth.models import AbstractUser
from django.db import models


class UserRole(models.TextChoices):
    ADMIN = "ADMIN", "Admin"
    LANDLORD = "LANDLORD", "Landlord"
    METER_READER = "METER_READER", "Meter Reader"
    TENANT = "TENANT", "Tenant"


class User(AbstractUser):
    role = models.CharField(
        max_length=30,
        choices=UserRole.choices,
        default=UserRole.TENANT,
    )
    phone_number = models.CharField(max_length=30, blank=True, null=True)
    is_phone_verified = models.BooleanField(default=False)

    def is_admin_user(self):
        return self.role == UserRole.ADMIN or self.is_superuser

    def is_landlord_user(self):
        return self.role == UserRole.LANDLORD

    def is_meter_reader_user(self):
        return self.role == UserRole.METER_READER

    def is_tenant_user(self):
        return self.role == UserRole.TENANT
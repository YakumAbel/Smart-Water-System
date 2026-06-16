from django.contrib import admin

from .models import Tenant


@admin.register(Tenant)
class TenantAdmin(admin.ModelAdmin):
    list_display = [
        "full_name",
        "phone_number",
        "email",
        "landlord",
        "category",
        "status",
        "created_at",
    ]
    list_filter = ["status", "category", "landlord"]
    search_fields = [
        "full_name",
        "phone_number",
        "email",
        "user__username",
        "landlord__business_name",
    ]
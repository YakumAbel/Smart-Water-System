from django.contrib import admin

from .models import AuditLog


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "user",
        "landlord",
        "action",
        "app_label",
        "model_name",
        "object_id",
        "ip_address",
        "created_at",
    ]
    list_filter = [
        "action",
        "landlord",
        "app_label",
        "model_name",
        "request_method",
        "created_at",
    ]
    search_fields = [
        "user__username",
        "landlord__business_name",
        "description",
        "object_repr",
        "object_id",
        "ip_address",
        "request_path",
    ]
    readonly_fields = [
        "user",
        "landlord",
        "action",
        "description",
        "app_label",
        "model_name",
        "object_id",
        "object_repr",
        "ip_address",
        "user_agent",
        "request_method",
        "request_path",
        "metadata",
        "created_at",
    ]
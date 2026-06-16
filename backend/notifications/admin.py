from django.contrib import admin

from .models import (
    Notification,
    NotificationLog,
    NotificationTemplate,
)


@admin.register(NotificationTemplate)
class NotificationTemplateAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "landlord",
        "notification_type",
        "channel",
        "is_active",
        "created_at",
    ]
    list_filter = [
        "notification_type",
        "channel",
        "is_active",
        "landlord",
    ]
    search_fields = [
        "name",
        "subject",
        "body",
        "landlord__business_name",
    ]


class NotificationLogInline(admin.TabularInline):
    model = NotificationLog
    extra = 0
    readonly_fields = [
        "status",
        "message",
        "created_at",
    ]


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "notification_type",
        "channel",
        "status",
        "tenant",
        "landlord",
        "is_read",
        "sent_at",
        "created_at",
    ]
    list_filter = [
        "notification_type",
        "channel",
        "status",
        "is_read",
        "landlord",
    ]
    search_fields = [
        "tenant__full_name",
        "tenant__phone_number",
        "user__username",
        "subject",
        "message",
    ]
    inlines = [NotificationLogInline]


@admin.register(NotificationLog)
class NotificationLogAdmin(admin.ModelAdmin):
    list_display = [
        "notification",
        "status",
        "message",
        "created_at",
    ]
    list_filter = [
        "status",
    ]

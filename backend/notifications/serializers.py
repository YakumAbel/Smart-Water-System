from rest_framework import serializers

from accounts.models import UserRole
from tenants.models import Tenant

from .models import (
    Notification,
    NotificationChannel,
    NotificationLog,
    NotificationTemplate,
    NotificationType,
)


class NotificationTemplateSerializer(serializers.ModelSerializer):
    landlord_name = serializers.CharField(
        source="landlord.business_name",
        read_only=True,
    )

    class Meta:
        model = NotificationTemplate
        fields = [
            "id",
            "landlord",
            "landlord_name",
            "name",
            "notification_type",
            "channel",
            "subject",
            "body",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "landlord",
            "landlord_name",
            "created_at",
            "updated_at",
        ]


class NotificationLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationLog
        fields = [
            "id",
            "notification",
            "status",
            "message",
            "created_at",
        ]
        read_only_fields = fields


class NotificationSerializer(serializers.ModelSerializer):
    landlord_name = serializers.CharField(
        source="landlord.business_name",
        read_only=True,
    )
    tenant_name = serializers.CharField(
        source="tenant.full_name",
        read_only=True,
    )
    tenant_phone = serializers.CharField(
        source="tenant.phone_number",
        read_only=True,
    )
    username = serializers.CharField(
        source="user.username",
        read_only=True,
    )
    logs = NotificationLogSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Notification
        fields = [
            "id",
            "landlord",
            "landlord_name",
            "tenant",
            "tenant_name",
            "tenant_phone",
            "user",
            "username",
            "notification_type",
            "channel",
            "subject",
            "message",
            "status",
            "bill",
            "payment",
            "penalty",
            "invoice",
            "receipt",
            "recipient_phone",
            "recipient_email",
            "metadata",
            "sent_at",
            "error_message",
            "is_read",
            "read_at",
            "created_at",
            "logs",
        ]
        read_only_fields = fields


class CreateManualNotificationSerializer(serializers.Serializer):
    tenant = serializers.PrimaryKeyRelatedField(
        queryset=Tenant.objects.select_related("landlord", "user").all(),
    )
    notification_type = serializers.ChoiceField(
        choices=NotificationType.choices,
        default=NotificationType.GENERAL,
    )
    channel = serializers.ChoiceField(
        choices=NotificationChannel.choices,
        default=NotificationChannel.IN_APP,
    )
    subject = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
    )
    message = serializers.CharField()

    def validate_tenant(self, value):
        request = self.context.get("request")
        user = request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            if value.landlord != user.landlord_profile:
                raise serializers.ValidationError(
                    "You can only notify your own tenants."
                )

        return value

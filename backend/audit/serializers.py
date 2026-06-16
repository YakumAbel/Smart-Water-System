from rest_framework import serializers

from .models import AuditLog


class AuditLogSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source="user.username",
        read_only=True,
    )
    user_role = serializers.CharField(
        source="user.role",
        read_only=True,
    )
    landlord_name = serializers.CharField(
        source="landlord.business_name",
        read_only=True,
    )

    class Meta:
        model = AuditLog
        fields = [
            "id",
            "user",
            "username",
            "user_role",
            "landlord",
            "landlord_name",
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
        read_only_fields = fields
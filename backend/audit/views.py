from rest_framework import viewsets

from accounts.models import UserRole
from accounts.permissions import IsAdminRole, IsLandlordRole

from .models import AuditLog
from .serializers import AuditLogSerializer


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AuditLogSerializer

    filterset_fields = [
        "user",
        "landlord",
        "action",
        "app_label",
        "model_name",
        "object_id",
        "ip_address",
        "request_method",
        "created_at",
    ]
    search_fields = [
        "user__username",
        "landlord__business_name",
        "description",
        "object_repr",
        "app_label",
        "model_name",
        "object_id",
        "ip_address",
        "request_path",
    ]
    ordering_fields = [
        "id",
        "action",
        "created_at",
    ]
    ordering = ["-created_at"]

    def get_permissions(self):
        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return AuditLog.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            return AuditLog.objects.filter(
                landlord=user.landlord_profile,
            ).select_related(
                "user",
                "landlord",
            )

        return AuditLog.objects.select_related(
            "user",
            "landlord",
        ).all()
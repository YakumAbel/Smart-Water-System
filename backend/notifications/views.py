
from django.utils import timezone

from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.models import UserRole
from accounts.permissions import (
    IsAdminRole,
    IsLandlordRole,
    IsTenantRole,
)

from audit.models import AuditAction
from audit.services import log_audit_event

from .models import (
    Notification,
    NotificationTemplate,
)
from .serializers import (
    CreateManualNotificationSerializer,
    NotificationSerializer,
    NotificationTemplateSerializer,
)
from .services import (
    create_notification,
    fake_send_notification,
)


class NotificationTemplateViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationTemplateSerializer

    filterset_fields = [
        "landlord",
        "notification_type",
        "channel",
        "is_active",
        "created_at",
    ]

    search_fields = [
        "name",
        "subject",
        "body",
        "landlord__business_name",
    ]

    ordering_fields = [
        "id",
        "name",
        "notification_type",
        "channel",
        "created_at",
        "updated_at",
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
            return NotificationTemplate.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            return NotificationTemplate.objects.filter(
                landlord=user.landlord_profile,
            ).select_related("landlord")

        return NotificationTemplate.objects.select_related(
            "landlord"
        ).all()

    def perform_create(self, serializer):
        user = self.request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            serializer.save(
                landlord=user.landlord_profile
            )
        else:
            serializer.save()


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NotificationSerializer

    filterset_fields = [
        "landlord",
        "tenant",
        "user",
        "notification_type",
        "channel",
        "status",
        "is_read",
        "bill",
        "payment",
        "penalty",
        "invoice",
        "receipt",
        "created_at",
    ]

    search_fields = [
        "tenant__full_name",
        "tenant__phone_number",
        "user__username",
        "subject",
        "message",
        "recipient_phone",
        "recipient_email",
    ]

    ordering_fields = [
        "id",
        "notification_type",
        "channel",
        "status",
        "is_read",
        "sent_at",
        "created_at",
    ]

    ordering = ["-created_at"]

    def get_permissions(self):
        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        user_role = getattr(self.request.user, "role", None)

        if self.action in [
            "create_manual",
            "send",
            "resend",
        ]:
            if user_role == UserRole.LANDLORD:
                return [IsLandlordRole()]

            return [IsAdminRole()]

        if self.action == "mark_read":
            if user_role == UserRole.TENANT:
                return [IsTenantRole()]

            if user_role == UserRole.LANDLORD:
                return [IsLandlordRole()]

            return [IsAdminRole()]

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        if user_role == UserRole.TENANT:
            return [IsTenantRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Notification.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        queryset = Notification.objects.select_related(
            "landlord",
            "tenant",
            "user",
            "bill",
            "payment",
            "penalty",
            "invoice",
            "receipt",
        ).prefetch_related(
            "logs"
        )

        if user_role == UserRole.LANDLORD:
            return queryset.filter(
                landlord=user.landlord_profile,
            )

        if user_role == UserRole.TENANT:
            return queryset.filter(
                tenant=user.tenant_profile,
            )

        return queryset.all()

    @action(
        detail=False,
        methods=["post"],
        url_path="create-manual",
    )
    def create_manual(self, request):
        serializer = CreateManualNotificationSerializer(
            data=request.data,
            context={
                "request": request,
            },
        )

        serializer.is_valid(raise_exception=True)

        tenant = serializer.validated_data["tenant"]

        notification = create_notification(
            landlord=tenant.landlord,
            tenant=tenant,
            user=tenant.user,
            notification_type=serializer.validated_data[
                "notification_type"
            ],
            channel=serializer.validated_data["channel"],
            subject=serializer.validated_data.get("subject"),
            message=serializer.validated_data["message"],
        )

        response_serializer = NotificationSerializer(
            notification
        )

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED,
        )

    @action(
        detail=True,
        methods=["post"],
        url_path="send",
    )
    def send(self, request, pk=None):
        notification = self.get_object()

        if notification.status == "SENT":
            return Response(
                {
                    "detail": (
                        "Notification has already been sent."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        notification = fake_send_notification(
            notification
        )

        log_audit_event(
            request=request,
            landlord=notification.landlord,
            action=AuditAction.SEND_NOTIFICATION,
            description=(
                f"Sent notification #{notification.id}"
            ),
            instance=notification,
            metadata={
                "notification_id": notification.id,
                "notification_type": (
                    notification.notification_type
                ),
                "channel": notification.channel,
                "tenant_id": (
                    notification.tenant.id
                    if notification.tenant
                    else None
                ),
            },
        )

        serializer = self.get_serializer(
            notification
        )

        return Response(serializer.data)

    @action(
        detail=True,
        methods=["post"],
        url_path="resend",
    )
    def resend(self, request, pk=None):
        notification = self.get_object()

        notification.status = "PENDING"
        notification.sent_at = None
        notification.error_message = None

        notification.save(
            update_fields=[
                "status",
                "sent_at",
                "error_message",
            ]
        )

        notification = fake_send_notification(
            notification
        )

        log_audit_event(
            request=request,
            landlord=notification.landlord,
            action=AuditAction.SEND_NOTIFICATION,
            description=(
                f"Resent notification #{notification.id}"
            ),
            instance=notification,
            metadata={
                "notification_id": notification.id,
                "notification_type": (
                    notification.notification_type
                ),
                "channel": notification.channel,
                "tenant_id": (
                    notification.tenant.id
                    if notification.tenant
                    else None
                ),
            },
        )

        serializer = self.get_serializer(
            notification
        )

        return Response(serializer.data)

    @action(
        detail=True,
        methods=["post"],
        url_path="mark-read",
    )
    def mark_read(self, request, pk=None):
        notification = self.get_object()

        notification.is_read = True
        notification.read_at = timezone.now()

        notification.save(
            update_fields=[
                "is_read",
                "read_at",
            ]
        )

        serializer = self.get_serializer(
            notification
        )

        return Response(serializer.data)
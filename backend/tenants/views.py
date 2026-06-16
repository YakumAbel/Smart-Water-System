from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.models import UserRole
from accounts.permissions import IsAdminRole, IsLandlordRole, IsTenantRole
from .models import Tenant
from .serializers import (
    TenantSerializer,
    CreateTenantSerializer,
    UpdateTenantSerializer,
)

from audit.models import AuditAction
from audit.services import log_audit_event

class TenantViewSet(viewsets.ModelViewSet):
    queryset = Tenant.objects.select_related(
        "user",
        "landlord",
        "category",
    ).all()

    filterset_fields = [
        "status",
        "category",
        "landlord",
        "created_at",
    ]
    search_fields = [
        "full_name",
        "phone_number",
        "email",
        "user__username",
        "landlord__business_name",
        "category__name",
    ]
    ordering_fields = [
        "id",
        "full_name",
        "phone_number",
        "created_at",
        "updated_at",
    ]
    ordering = ["-created_at"]
    def get_permissions(self):
        """
        Permissions:
        - Admin can list/retrieve all tenants.
        - Landlord can create/update/list/retrieve only own tenants.
        - Tenant can view own profile through /api/tenants/me/
        """

        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        if self.action == "me":
            return [IsTenantRole()]

        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsLandlordRole()]

        if self.action in ["list", "retrieve"]:
            user_role = getattr(self.request.user, "role", None)

            if user_role == UserRole.LANDLORD:
                return [IsLandlordRole()]

            return [IsAdminRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Tenant.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user.is_authenticated and user_role == UserRole.LANDLORD:
            return Tenant.objects.filter(
                landlord=user.landlord_profile
            ).select_related("user", "landlord", "category")

        if user.is_authenticated and user_role == UserRole.TENANT:
            return Tenant.objects.filter(
                user=user
            ).select_related("user", "landlord", "category")

        return Tenant.objects.select_related(
            "user",
            "landlord",
            "category",
        ).all()

    def get_serializer_class(self):
        if self.action == "create":
            return CreateTenantSerializer

        if self.action in ["update", "partial_update"]:
            return UpdateTenantSerializer

        return TenantSerializer

    @action(detail=False, methods=["get"])
    def me(self, request):
        tenant = request.user.tenant_profile
        serializer = TenantSerializer(tenant)
        return Response(serializer.data)
    
    def perform_create(self, serializer):
        tenant = serializer.save()

        log_audit_event(
            request=self.request,
            landlord=tenant.landlord,
            action=AuditAction.CREATE,
            description=f"Created tenant: {tenant.full_name}",
            instance=tenant,
            metadata={
                "tenant_id": tenant.id,
                "tenant_name": tenant.full_name,
                "phone_number": tenant.phone_number,
        },
    )


    def perform_update(self, serializer):
        tenant = serializer.save()

        log_audit_event(
            request=self.request,
            landlord=tenant.landlord,
            action=AuditAction.UPDATE,
            description=f"Updated tenant: {tenant.full_name}",
            instance=tenant,
            metadata={
                "tenant_id": tenant.id,
                "tenant_name": tenant.full_name,
        },
    )


    def perform_destroy(self, instance):
        landlord = instance.landlord
        tenant_id = instance.id
        tenant_name = instance.full_name

        log_audit_event(
            request=self.request,
            landlord=landlord,
            action=AuditAction.DELETE,
            description=f"Deleted tenant: {tenant_name}",
            instance=instance,
            metadata={
                "tenant_id": tenant_id,
                "tenant_name": tenant_name,
        },
    )

        instance.delete()
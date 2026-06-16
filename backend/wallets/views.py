from rest_framework import viewsets

from accounts.models import UserRole
from accounts.permissions import IsAdminRole, IsLandlordRole, IsTenantRole
from .models import TenantWallet, WalletTransaction
from .serializers import TenantWalletSerializer, WalletTransactionSerializer


class TenantWalletViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = TenantWalletSerializer

    filterset_fields = [
        "tenant",
        "updated_at",
        "created_at",
    ]
    search_fields = [
        "tenant__full_name",
        "tenant__phone_number",
    ]
    ordering_fields = [
        "id",
        "balance",
        "created_at",
        "updated_at",
    ]
    ordering = ["-updated_at"]

    def get_permissions(self):
        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.TENANT:
            return [IsTenantRole()]

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return TenantWallet.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user.is_authenticated and user_role == UserRole.TENANT:
            return TenantWallet.objects.filter(
                tenant=user.tenant_profile
            ).select_related("tenant")

        if user.is_authenticated and user_role == UserRole.LANDLORD:
            return TenantWallet.objects.filter(
                tenant__landlord=user.landlord_profile
            ).select_related("tenant")

        return TenantWallet.objects.select_related("tenant").all()


class WalletTransactionViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = WalletTransactionSerializer

    filterset_fields = [
        "wallet",
        "transaction_type",
        "reference",
        "created_at",
    ]
    search_fields = [
        "wallet__tenant__full_name",
        "wallet__tenant__phone_number",
        "description",
        "reference",
    ]
    ordering_fields = [
        "id",
        "amount",
        "transaction_type",
        "created_at",
    ]
    ordering = ["-created_at"]

    def get_permissions(self):
        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.TENANT:
            return [IsTenantRole()]

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return WalletTransaction.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user.is_authenticated and user_role == UserRole.TENANT:
            return WalletTransaction.objects.filter(
                wallet__tenant=user.tenant_profile
            ).select_related("wallet", "wallet__tenant")

        if user.is_authenticated and user_role == UserRole.LANDLORD:
            return WalletTransaction.objects.filter(
                wallet__tenant__landlord=user.landlord_profile
            ).select_related("wallet", "wallet__tenant")

        return WalletTransaction.objects.select_related(
            "wallet",
            "wallet__tenant",
        ).all()
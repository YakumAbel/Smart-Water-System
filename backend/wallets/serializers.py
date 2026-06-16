from rest_framework import serializers

from .models import TenantWallet, WalletTransaction


class TenantWalletSerializer(serializers.ModelSerializer):
    tenant_name = serializers.CharField(source="tenant.full_name", read_only=True)
    tenant_phone = serializers.CharField(source="tenant.phone_number", read_only=True)

    class Meta:
        model = TenantWallet
        fields = [
            "id",
            "tenant",
            "tenant_name",
            "tenant_phone",
            "balance",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "tenant",
            "tenant_name",
            "tenant_phone",
            "balance",
            "created_at",
            "updated_at",
        ]


class WalletTransactionSerializer(serializers.ModelSerializer):
    tenant_name = serializers.CharField(source="wallet.tenant.full_name", read_only=True)

    class Meta:
        model = WalletTransaction
        fields = [
            "id",
            "wallet",
            "tenant_name",
            "transaction_type",
            "amount",
            "description",
            "reference",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "wallet",
            "tenant_name",
            "transaction_type",
            "amount",
            "description",
            "reference",
            "created_at",
        ]
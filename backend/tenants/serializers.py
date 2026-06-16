from django.db import transaction
from rest_framework import serializers

from accounts.models import User, UserRole
from accounts.serializers import UserSerializer
from billing.models import BillingCategory, LandlordBillingCategory
from wallets.models import TenantWallet
from .models import Tenant


class TenantSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    landlord_name = serializers.CharField(source="landlord.business_name", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)
    wallet_balance = serializers.SerializerMethodField()

    class Meta:
        model = Tenant
        fields = [
            "id",
            "user",
            "landlord",
            "landlord_name",
            "category",
            "category_name",
            "full_name",
            "phone_number",
            "email",
            "status",
            "wallet_balance",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "user",
            "landlord",
            "landlord_name",
            "category_name",
            "wallet_balance",
            "created_at",
            "updated_at",
        ]

    def get_wallet_balance(self, obj):
        wallet = getattr(obj, "wallet", None)
        if wallet:
            return wallet.balance
        return "0.00"


class CreateTenantSerializer(serializers.ModelSerializer):
    username = serializers.CharField(write_only=True)
    password = serializers.CharField(write_only=True, min_length=6)
    category = serializers.PrimaryKeyRelatedField(
        queryset=BillingCategory.objects.filter(is_active=True)
    )

    class Meta:
        model = Tenant
        fields = [
            "id",
            "username",
            "password",
            "category",
            "full_name",
            "phone_number",
            "email",
            "status",
        ]
        read_only_fields = ["id", "status"]

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("A user with this username already exists.")
        return value

    def validate_category(self, value):
        request = self.context.get("request")

        if not request or not request.user.is_authenticated:
            raise serializers.ValidationError("Authentication is required.")

        landlord = request.user.landlord_profile

        is_assigned = LandlordBillingCategory.objects.filter(
            landlord=landlord,
            category=value,
            is_active=True,
        ).exists()

        if not is_assigned:
            raise serializers.ValidationError(
                "This billing category is not assigned to your landlord account."
            )

        return value

    @transaction.atomic
    def create(self, validated_data):
        request = self.context["request"]
        landlord = request.user.landlord_profile

        username = validated_data.pop("username")
        password = validated_data.pop("password")

        full_name = validated_data.get("full_name")
        phone_number = validated_data.get("phone_number")
        email = validated_data.get("email", "")

        name_parts = full_name.split(" ", 1)
        first_name = name_parts[0]
        last_name = name_parts[1] if len(name_parts) > 1 else ""

        user = User.objects.create_user(
            username=username,
            password=password,
            email=email or "",
            first_name=first_name,
            last_name=last_name,
            phone_number=phone_number,
            role=UserRole.TENANT,
        )

        tenant = Tenant.objects.create(
            landlord=landlord,
            user=user,
            **validated_data,
        )

        TenantWallet.objects.create(tenant=tenant)

        return tenant


class UpdateTenantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tenant
        fields = [
            "category",
            "full_name",
            "phone_number",
            "email",
            "status",
        ]

    def validate_category(self, value):
        request = self.context.get("request")

        if not request or not request.user.is_authenticated:
            raise serializers.ValidationError("Authentication is required.")

        landlord = request.user.landlord_profile

        is_assigned = LandlordBillingCategory.objects.filter(
            landlord=landlord,
            category=value,
            is_active=True,
        ).exists()

        if not is_assigned:
            raise serializers.ValidationError(
                "This billing category is not assigned to your landlord account."
            )

        return value
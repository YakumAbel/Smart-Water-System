from decimal import Decimal

from rest_framework import serializers

from accounts.models import UserRole
from billing.models import Bill
from tenants.models import Tenant

from .models import Payment, PaymentMethod, Receipt
from .services import (
    create_receipt_for_payment,
    pay_bill_from_wallet,
    top_up_wallet,
)


class PaymentSerializer(serializers.ModelSerializer):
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
    bill_reference = serializers.SerializerMethodField()
    recorded_by_username = serializers.CharField(
        source="recorded_by.username",
        read_only=True,
    )

    class Meta:
        model = Payment
        fields = [
            "id",
            "landlord",
            "landlord_name",
            "tenant",
            "tenant_name",
            "tenant_phone",
            "bill",
            "bill_reference",
            "wallet_transaction",
            "payment_type",
            "payment_method",
            "status",
            "amount",
            "reference",
            "notes",
            "recorded_by",
            "recorded_by_username",
            "created_at",
        ]
        read_only_fields = fields

    def get_bill_reference(self, obj):
        if obj.bill:
            return f"Bill #{obj.bill.id} - {obj.bill.billing_period.name}"
        return None


class WalletTopUpSerializer(serializers.Serializer):
    tenant = serializers.PrimaryKeyRelatedField(
        queryset=Tenant.objects.select_related("landlord").all(),
    )
    amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
    )
    payment_method = serializers.ChoiceField(
        choices=PaymentMethod.choices,
        default=PaymentMethod.CASH,
    )
    reference = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
    )
    notes = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
    )

    def validate_amount(self, value):
        if value <= Decimal("0.00"):
            raise serializers.ValidationError(
                "Amount must be greater than zero."
            )
        return value

    def validate_tenant(self, value):
        request = self.context.get("request")
        user = request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            if value.landlord != user.landlord_profile:
                raise serializers.ValidationError(
                    "You can only top up wallets for your own tenants."
                )

        return value

    def create(self, validated_data):
        request = self.context.get("request")

        return top_up_wallet(
            tenant=validated_data["tenant"],
            amount=validated_data["amount"],
            payment_method=validated_data["payment_method"],
            reference=validated_data.get("reference"),
            notes=validated_data.get("notes"),
            recorded_by=request.user,
        )


class PayBillFromWalletSerializer(serializers.Serializer):
    bill = serializers.PrimaryKeyRelatedField(
        queryset=Bill.objects.select_related(
            "landlord",
            "tenant",
            "billing_period",
        ).all(),
    )
    amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        required=False,
        allow_null=True,
    )
    reference = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
    )
    notes = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
    )

    def validate_bill(self, value):
        request = self.context.get("request")
        user = request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            if value.landlord != user.landlord_profile:
                raise serializers.ValidationError(
                    "You can only pay bills for your own tenants."
                )

        if user_role == UserRole.TENANT:
            if value.tenant != user.tenant_profile:
                raise serializers.ValidationError(
                    "You can only pay your own bills."
                )

        return value

    def validate_amount(self, value):
        if value is not None and value <= Decimal("0.00"):
            raise serializers.ValidationError(
                "Amount must be greater than zero."
            )
        return value

    def create(self, validated_data):
        request = self.context.get("request")

        return pay_bill_from_wallet(
            bill=validated_data["bill"],
            amount=validated_data.get("amount"),
            reference=validated_data.get("reference"),
            notes=validated_data.get("notes"),
            recorded_by=request.user,
        )
    
class ReceiptSerializer(serializers.ModelSerializer):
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
    payment_reference = serializers.CharField(
        source="payment.reference",
        read_only=True,
    )
    payment_type = serializers.CharField(
        source="payment.payment_type",
        read_only=True,
    )
    payment_method = serializers.CharField(
        source="payment.payment_method",
        read_only=True,
    )
    bill_reference = serializers.SerializerMethodField()

    class Meta:
        model = Receipt
        fields = [
            "id",
            "receipt_number",
            "landlord",
            "landlord_name",
            "tenant",
            "tenant_name",
            "tenant_phone",
            "payment",
            "payment_reference",
            "payment_type",
            "payment_method",
            "bill",
            "bill_reference",
            "amount",
            "status",
            "notes",
            "issued_at",
        ]
        read_only_fields = fields

    def get_bill_reference(self, obj):
        if obj.bill:
            return f"Bill #{obj.bill.id} - {obj.bill.billing_period.name}"
        return None


class CreateReceiptSerializer(serializers.Serializer):
    payment = serializers.PrimaryKeyRelatedField(
        queryset=Payment.objects.select_related(
            "landlord",
            "tenant",
            "bill",
            "bill__billing_period",
        ).all(),
    )
    notes = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True,
    )

    def validate_payment(self, value):
        request = self.context.get("request")
        user = request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            if value.landlord != user.landlord_profile:
                raise serializers.ValidationError(
                    "You can only create receipts for your own payments."
                )

        if user_role == UserRole.TENANT:
            raise serializers.ValidationError(
                "Tenants cannot issue receipts."
            )

        return value

    def create(self, validated_data):
        return create_receipt_for_payment(
            payment=validated_data["payment"],
            notes=validated_data.get("notes"),
        )

from rest_framework import serializers
from decimal import Decimal

from landlords.models import Landlord
from .models import (
    BillingCategory,
    LandlordBillingCategory,
    BillingPeriod,
    Bill,
    PenaltyRule,
    Penalty,
    Invoice,
)

class BillingCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = BillingCategory
        fields = [
            "id",
            "name",
            "description",
            "water_tariff_per_unit",
            "fixed_charge",
            "service_fee",
            "vat_percentage",
            "penalty_default_percentage",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class LandlordBillingCategorySerializer(serializers.ModelSerializer):
    landlord_name = serializers.CharField(source="landlord.business_name", read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = LandlordBillingCategory
        fields = [
            "id",
            "landlord",
            "landlord_name",
            "category",
            "category_name",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def validate_landlord(self, value):
        if not value.is_active_landlord():
            raise serializers.ValidationError("Cannot assign categories to inactive landlord.")
        return value

    def validate_category(self, value):
        if not value.is_active:
            raise serializers.ValidationError("Cannot assign inactive billing category.")
        return value
class BillingPeriodSerializer(serializers.ModelSerializer):
    landlord_name = serializers.CharField(
        source="landlord.business_name",
        read_only=True,
    )

    class Meta:
        model = BillingPeriod
        fields = [
            "id",
            "landlord",
            "landlord_name",
            "name",
            "start_date",
            "end_date",
            "due_date",
            "status",
            "opened_at",
            "closed_at",
            "processed_at",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "landlord",
            "landlord_name",
            "status",
            "opened_at",
            "closed_at",
            "processed_at",
            "created_at",
        ]

    def validate(self, attrs):
        start_date = attrs.get("start_date")
        end_date = attrs.get("end_date")
        due_date = attrs.get("due_date")

        if start_date and end_date and end_date < start_date:
            raise serializers.ValidationError(
                "End date cannot be earlier than start date."
            )

        if end_date and due_date and due_date < end_date:
            raise serializers.ValidationError(
                "Due date cannot be earlier than end date."
            )

        return attrs
    
class BillSerializer(serializers.ModelSerializer):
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
    billing_period_name = serializers.CharField(
        source="billing_period.name",
        read_only=True,
    )
    meter_number = serializers.CharField(
        source="meter.meter_number",
        read_only=True,
    )

    class Meta:
        model = Bill
        fields = [
            "id",
            "landlord",
            "landlord_name",
            "tenant",
            "tenant_name",
            "tenant_phone",
            "billing_period",
            "billing_period_name",
            "meter",
            "meter_number",
            "reading",
            "consumption",
            "water_charge",
            "fixed_charge",
            "service_fee",
            "vat_amount",
            "penalty_amount",
            "total_amount",
            "amount_paid",
            "balance",
            "due_date",
            "status",
            "generated_at",
            "updated_at",
        ]
        read_only_fields = fields

class PenaltyRuleSerializer(serializers.ModelSerializer):
    landlord_name = serializers.CharField(
        source="landlord.business_name",
        read_only=True,
    )

    class Meta:
        model = PenaltyRule
        fields = [
            "id",
            "landlord",
            "landlord_name",
            "name",
            "penalty_type",
            "fixed_amount",
            "percentage",
            "grace_days",
            "is_recurring",
            "recurrence_days",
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

    def validate(self, attrs):
        penalty_type = attrs.get(
            "penalty_type",
            getattr(self.instance, "penalty_type", None),
        )
        fixed_amount = attrs.get(
            "fixed_amount",
            getattr(self.instance, "fixed_amount", Decimal("0.00")),
        )
        percentage = attrs.get(
            "percentage",
            getattr(self.instance, "percentage", Decimal("0.00")),
        )
        is_recurring = attrs.get(
            "is_recurring",
            getattr(self.instance, "is_recurring", False),
        )
        recurrence_days = attrs.get(
            "recurrence_days",
            getattr(self.instance, "recurrence_days", 30),
        )

        if penalty_type == "FIXED" and fixed_amount <= Decimal("0.00"):
            raise serializers.ValidationError(
                "Fixed penalty rules must have a fixed_amount greater than zero."
            )

        if penalty_type == "PERCENTAGE" and percentage <= Decimal("0.00"):
            raise serializers.ValidationError(
                "Percentage penalty rules must have a percentage greater than zero."
            )

        if is_recurring and recurrence_days <= 0:
            raise serializers.ValidationError(
                "Recurring penalty rules must have recurrence_days greater than zero."
            )

        return attrs


class PenaltySerializer(serializers.ModelSerializer):
    landlord_name = serializers.CharField(
        source="landlord.business_name",
        read_only=True,
    )
    tenant_name = serializers.CharField(
        source="bill.tenant.full_name",
        read_only=True,
    )
    tenant_phone = serializers.CharField(
        source="bill.tenant.phone_number",
        read_only=True,
    )
    bill_status = serializers.CharField(
        source="bill.status",
        read_only=True,
    )
    rule_name = serializers.CharField(
        source="rule.name",
        read_only=True,
    )

    class Meta:
        model = Penalty
        fields = [
            "id",
            "landlord",
            "landlord_name",
            "bill",
            "tenant_name",
            "tenant_phone",
            "bill_status",
            "rule",
            "rule_name",
            "amount",
            "description",
            "applied_at",
        ]
        read_only_fields = fields

class InvoiceSerializer(serializers.ModelSerializer):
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
    billing_period_name = serializers.CharField(
        source="bill.billing_period.name",
        read_only=True,
    )
    meter_number = serializers.CharField(
        source="bill.meter.meter_number",
        read_only=True,
    )

    # Bill snapshot fields for printable invoice data
    consumption = serializers.DecimalField(
        source="bill.consumption",
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )
    water_charge = serializers.DecimalField(
        source="bill.water_charge",
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )
    fixed_charge = serializers.DecimalField(
        source="bill.fixed_charge",
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )
    service_fee = serializers.DecimalField(
        source="bill.service_fee",
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )
    vat_amount = serializers.DecimalField(
        source="bill.vat_amount",
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )
    penalty_amount = serializers.DecimalField(
        source="bill.penalty_amount",
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )
    total_amount = serializers.DecimalField(
        source="bill.total_amount",
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )
    amount_paid = serializers.DecimalField(
        source="bill.amount_paid",
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )
    balance = serializers.DecimalField(
        source="bill.balance",
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )
    bill_status = serializers.CharField(
        source="bill.status",
        read_only=True,
    )

    class Meta:
        model = Invoice
        fields = [
            "id",
            "invoice_number",
            "landlord",
            "landlord_name",
            "tenant",
            "tenant_name",
            "tenant_phone",
            "bill",
            "billing_period_name",
            "meter_number",
            "issue_date",
            "due_date",
            "status",
            "consumption",
            "water_charge",
            "fixed_charge",
            "service_fee",
            "vat_amount",
            "penalty_amount",
            "total_amount",
            "amount_paid",
            "balance",
            "bill_status",
            "notes",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields


class CreateInvoiceSerializer(serializers.Serializer):
    bill = serializers.PrimaryKeyRelatedField(
        queryset=Bill.objects.select_related(
            "landlord",
            "tenant",
            "billing_period",
            "meter",
        ).all(),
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

        if user_role == "LANDLORD":
            if value.landlord != user.landlord_profile:
                raise serializers.ValidationError(
                    "You can only create invoices for your own bills."
                )

        return value

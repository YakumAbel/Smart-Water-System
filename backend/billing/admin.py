from django.contrib import admin

from .models import (
    BillingCategory,
    LandlordBillingCategory,
    BillingPeriod,
    Bill,
    PenaltyRule,
    Penalty,
    Invoice,
)


@admin.register(BillingCategory)
class BillingCategoryAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "water_tariff_per_unit",
        "fixed_charge",
        "service_fee",
        "vat_percentage",
        "is_active",
    ]
    list_filter = [
        "is_active",
    ]
    search_fields = [
        "name",
    ]


@admin.register(LandlordBillingCategory)
class LandlordBillingCategoryAdmin(admin.ModelAdmin):
    list_display = [
        "landlord",
        "category",
        "is_active",
        "created_at",
    ]
    list_filter = [
        "is_active",
    ]
    search_fields = [
        "landlord__business_name",
        "category__name",
    ]


@admin.register(BillingPeriod)
class BillingPeriodAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "landlord",
        "start_date",
        "end_date",
        "due_date",
        "status",
        "created_at",
    ]
    list_filter = [
        "status",
        "landlord",
    ]
    search_fields = [
        "name",
        "landlord__business_name",
    ]
@admin.register(Bill)
class BillAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "tenant",
        "meter",
        "billing_period",
        "total_amount",
        "amount_paid",
        "balance",
        "status",
        "due_date",
        "generated_at",
    ]
    list_filter = [
        "status",
        "billing_period",
        "landlord",
    ]
    search_fields = [
        "tenant__full_name",
        "tenant__phone_number",
        "meter__meter_number",
        "billing_period__name",
        "landlord__business_name",
    ]

@admin.register(PenaltyRule)
class PenaltyRuleAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "landlord",
        "penalty_type",
        "fixed_amount",
        "percentage",
        "grace_days",
        "is_recurring",
        "recurrence_days",
        "is_active",
        "created_at",
    ]
    list_filter = [
        "penalty_type",
        "is_recurring",
        "is_active",
        "landlord",
    ]
    search_fields = [
        "name",
        "landlord__business_name",
    ]


@admin.register(Penalty)
class PenaltyAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "bill",
        "landlord",
        "rule",
        "amount",
        "applied_at",
    ]
    list_filter = [
        "landlord",
        "rule",
        "applied_at",
    ]
    search_fields = [
        "bill__tenant__full_name",
        "bill__tenant__phone_number",
        "rule__name",
        "landlord__business_name",
    ]

@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = [
        "invoice_number",
        "tenant",
        "landlord",
        "bill",
        "due_date",
        "status",
        "created_at",
    ]
    list_filter = [
        "status",
        "landlord",
        "due_date",
    ]
    search_fields = [
        "invoice_number",
        "tenant__full_name",
        "tenant__phone_number",
        "landlord__business_name",
        "bill__id",
    ]

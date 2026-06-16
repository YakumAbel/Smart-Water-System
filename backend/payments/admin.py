from django.contrib import admin

from .models import Payment, Receipt


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "tenant",
        "landlord",
        "payment_type",
        "payment_method",
        "status",
        "amount",
        "reference",
        "recorded_by",
        "created_at",
    ]
    list_filter = [
        "payment_type",
        "payment_method",
        "status",
        "landlord",
    ]
    search_fields = [
        "tenant__full_name",
        "tenant__phone_number",
        "landlord__business_name",
        "reference",
        "recorded_by__username",
    ]

@admin.register(Receipt)
class ReceiptAdmin(admin.ModelAdmin):
    list_display = [
        "receipt_number",
        "tenant",
        "landlord",
        "payment",
        "bill",
        "amount",
        "status",
        "issued_at",
    ]
    list_filter = [
        "status",
        "landlord",
        "issued_at",
    ]
    search_fields = [
        "receipt_number",
        "tenant__full_name",
        "tenant__phone_number",
        "landlord__business_name",
        "payment__reference",
        "bill__id",
    ]

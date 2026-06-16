from django.contrib import admin

from .models import TenantWallet, WalletTransaction


@admin.register(TenantWallet)
class TenantWalletAdmin(admin.ModelAdmin):
    list_display = [
        "tenant",
        "balance",
        "created_at",
        "updated_at",
    ]
    search_fields = [
        "tenant__full_name",
        "tenant__phone_number",
    ]


@admin.register(WalletTransaction)
class WalletTransactionAdmin(admin.ModelAdmin):
    list_display = [
        "wallet",
        "transaction_type",
        "amount",
        "reference",
        "created_at",
    ]
    list_filter = ["transaction_type"]
    search_fields = [
        "wallet__tenant__full_name",
        "wallet__tenant__phone_number",
        "reference",
    ]
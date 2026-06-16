from django.contrib import admin

from django.contrib import admin
from .models import Landlord


@admin.register(Landlord)
class LandlordAdmin(admin.ModelAdmin):
    list_display = ["business_name", "contact_phone", "contact_email", "status", "created_at"]
    list_filter = ["status"]
    search_fields = ["business_name", "contact_phone", "contact_email"]

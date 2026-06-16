from django.contrib import admin

from .models import Property, Building, Zone, Unit


@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "landlord",
        "address",
        "latitude",
        "longitude",
        "created_at",
    ]
    list_filter = ["landlord"]
    search_fields = ["name", "address", "landlord__business_name"]


@admin.register(Building)
class BuildingAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "property",
        "created_at",
    ]
    list_filter = ["property"]
    search_fields = ["name", "property__name"]


@admin.register(Zone)
class ZoneAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "landlord",
        "created_at",
    ]
    list_filter = ["landlord"]
    search_fields = ["name", "landlord__business_name"]


@admin.register(Unit)
class UnitAdmin(admin.ModelAdmin):
    list_display = [
        "unit_number",
        "building",
        "tenant",
        "created_at",
    ]
    list_filter = ["building"]
    search_fields = [
        "unit_number",
        "building__name",
        "tenant__full_name",
    ]
from django.contrib import admin

from .models import (
    Meter,
    MeterReaderProfile,
    MeterReaderAssignment,
    MeterReading,
)


@admin.register(Meter)
class MeterAdmin(admin.ModelAdmin):
    list_display = [
        "meter_number",
        "landlord",
        "meter_type",
        "status",
        "tenant",
        "property",
        "zone",
        "unit",
        "last_reading",
        "created_at",
    ]
    list_filter = [
        "meter_type",
        "status",
        "landlord",
    ]
    search_fields = [
        "meter_number",
        "tenant__full_name",
        "landlord__business_name",
    ]


@admin.register(MeterReaderProfile)
class MeterReaderProfileAdmin(admin.ModelAdmin):
    list_display = [
        "full_name",
        "phone_number",
        "email",
        "landlord",
        "status",
        "created_at",
    ]
    list_filter = [
        "status",
        "landlord",
    ]
    search_fields = [
        "full_name",
        "phone_number",
        "email",
        "user__username",
        "landlord__business_name",
    ]


@admin.register(MeterReaderAssignment)
class MeterReaderAssignmentAdmin(admin.ModelAdmin):
    list_display = [
        "meter_reader",
        "meter",
        "assigned_by",
        "assigned_at",
    ]
    search_fields = [
        "meter_reader__full_name",
        "meter__meter_number",
    ]


@admin.register(MeterReading)
class MeterReadingAdmin(admin.ModelAdmin):
    list_display = [
        "meter",
        "tenant",
        "billing_period",
        "previous_reading",
        "current_reading",
        "consumption",
        "is_flagged",
        "submitted_by",
        "submitted_at",
    ]
    list_filter = [
        "is_flagged",
        "billing_period",
    ]
    search_fields = [
        "meter__meter_number",
        "tenant__full_name",
        "submitted_by__username",
    ]
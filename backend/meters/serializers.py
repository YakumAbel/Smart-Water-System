from django.db import transaction
from rest_framework import serializers

from accounts.models import User, UserRole
from accounts.serializers import UserSerializer
from .models import (
    Meter,
    MeterStatus,
    MeterReaderProfile,
    MeterReaderAssignment,
    MeterReading,
)
from billing.models import BillingPeriodStatus


class MeterSerializer(serializers.ModelSerializer):
    landlord_name = serializers.CharField(
        source="landlord.business_name",
        read_only=True,
    )
    tenant_name = serializers.CharField(source="tenant.full_name", read_only=True)
    property_name = serializers.CharField(source="property.name", read_only=True)
    zone_name = serializers.CharField(source="zone.name", read_only=True)
    unit_number = serializers.CharField(source="unit.unit_number", read_only=True)

    class Meta:
        model = Meter
        fields = [
            "id",
            "landlord",
            "landlord_name",
            "meter_number",
            "meter_type",
            "status",
            "property",
            "property_name",
            "zone",
            "zone_name",
            "unit",
            "unit_number",
            "tenant",
            "tenant_name",
            "installation_date",
            "last_reading",
            "latitude",
            "longitude",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "landlord",
            "landlord_name",
            "property_name",
            "zone_name",
            "unit_number",
            "tenant_name",
            "created_at",
            "updated_at",
        ]

    def validate_property(self, value):
        if value is None:
            return value

        request = self.context.get("request")
        landlord = request.user.landlord_profile

        if value.landlord != landlord:
            raise serializers.ValidationError(
                "You can only assign meters to your own properties."
            )

        return value

    def validate_zone(self, value):
        if value is None:
            return value

        request = self.context.get("request")
        landlord = request.user.landlord_profile

        if value.landlord != landlord:
            raise serializers.ValidationError(
                "You can only assign meters to your own zones."
            )

        return value

    def validate_unit(self, value):
        if value is None:
            return value

        request = self.context.get("request")
        landlord = request.user.landlord_profile

        if value.building.property.landlord != landlord:
            raise serializers.ValidationError(
                "You can only assign meters to your own units."
            )

        return value

    def validate_tenant(self, value):
        if value is None:
            return value

        request = self.context.get("request")
        landlord = request.user.landlord_profile

        if value.landlord != landlord:
            raise serializers.ValidationError(
                "You can only assign meters to your own tenants."
            )

        return value

    def validate(self, attrs):
        unit = attrs.get("unit", getattr(self.instance, "unit", None))
        tenant = attrs.get("tenant", getattr(self.instance, "tenant", None))

        if unit and tenant:
            if unit.tenant and unit.tenant != tenant:
                raise serializers.ValidationError(
                    "The selected unit is already assigned to a different tenant."
                )

        return attrs

    def create(self, validated_data):
        request = self.context.get("request")
        landlord = request.user.landlord_profile

        tenant = validated_data.get("tenant")

        if tenant:
            validated_data["status"] = MeterStatus.ASSIGNED

        return Meter.objects.create(
            landlord=landlord,
            **validated_data,
        )

    def update(self, instance, validated_data):
        tenant = validated_data.get("tenant", instance.tenant)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if tenant:
            instance.status = MeterStatus.ASSIGNED
        else:
            instance.status = MeterStatus.AVAILABLE

        instance.save()
        return instance


class MeterReaderProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    landlord_name = serializers.CharField(
        source="landlord.business_name",
        read_only=True,
    )

    class Meta:
        model = MeterReaderProfile
        fields = [
            "id",
            "user",
            "landlord",
            "landlord_name",
            "full_name",
            "phone_number",
            "email",
            "status",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "user",
            "landlord",
            "landlord_name",
            "created_at",
        ]


class CreateMeterReaderProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(write_only=True)
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = MeterReaderProfile
        fields = [
            "id",
            "username",
            "password",
            "full_name",
            "phone_number",
            "email",
            "status",
        ]
        read_only_fields = ["id", "status"]

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError(
                "A user with this username already exists."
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
            role=UserRole.METER_READER,
        )

        meter_reader = MeterReaderProfile.objects.create(
            landlord=landlord,
            user=user,
            **validated_data,
        )

        return meter_reader


class MeterReaderAssignmentSerializer(serializers.ModelSerializer):
    meter_reader_name = serializers.CharField(
        source="meter_reader.full_name",
        read_only=True,
    )
    meter_number = serializers.CharField(
        source="meter.meter_number",
        read_only=True,
    )

    class Meta:
        model = MeterReaderAssignment
        fields = [
            "id",
            "meter_reader",
            "meter_reader_name",
            "meter",
            "meter_number",
            "assigned_by",
            "assigned_at",
        ]
        read_only_fields = [
            "id",
            "meter_reader_name",
            "meter_number",
            "assigned_by",
            "assigned_at",
        ]

    def validate_meter_reader(self, value):
        request = self.context.get("request")
        landlord = request.user.landlord_profile

        if value.landlord != landlord:
            raise serializers.ValidationError(
                "You can only assign your own meter readers."
            )

        if not value.is_active_reader():
            raise serializers.ValidationError(
                "Cannot assign an inactive meter reader."
            )

        return value

    def validate_meter(self, value):
        request = self.context.get("request")
        landlord = request.user.landlord_profile

        if value.landlord != landlord:
            raise serializers.ValidationError(
                "You can only assign your own meters."
            )

        return value

    def create(self, validated_data):
        request = self.context.get("request")

        return MeterReaderAssignment.objects.create(
            assigned_by=request.user,
            **validated_data,
        )
class MeterReadingSerializer(serializers.ModelSerializer):
    billing_period_name = serializers.CharField(
        source="billing_period.name",
        read_only=True,
    )
    meter_number = serializers.CharField(
        source="meter.meter_number",
        read_only=True,
    )
    tenant_name = serializers.CharField(
        source="tenant.full_name",
        read_only=True,
    )
    submitted_by_username = serializers.CharField(
        source="submitted_by.username",
        read_only=True,
    )

    class Meta:
        model = MeterReading
        fields = [
            "id",
            "billing_period",
            "billing_period_name",
            "meter",
            "meter_number",
            "tenant",
            "tenant_name",
            "submitted_by",
            "submitted_by_username",
            "previous_reading",
            "current_reading",
            "consumption",
            "photo",
            "anomaly_note",
            "is_flagged",
            "submitted_at",
        ]
        read_only_fields = [
            "id",
            "billing_period_name",
            "meter_number",
            "tenant",
            "tenant_name",
            "submitted_by",
            "submitted_by_username",
            "previous_reading",
            "consumption",
            "is_flagged",
            "submitted_at",
        ]

    def validate(self, attrs):
        request = self.context.get("request")

        if not request or not request.user.is_authenticated:
            raise serializers.ValidationError("Authentication is required.")

        user = request.user

        try:
            meter_reader_profile = user.meter_reader_profile
        except Exception:
            raise serializers.ValidationError(
                "Only meter readers with valid profiles can submit readings."
            )

        billing_period = attrs.get("billing_period")
        meter = attrs.get("meter")
        current_reading = attrs.get("current_reading")

        if billing_period.status != BillingPeriodStatus.OPEN:
            raise serializers.ValidationError(
                "Readings can only be submitted for an open billing period."
            )

        if meter.landlord != meter_reader_profile.landlord:
            raise serializers.ValidationError(
                "This meter does not belong to your landlord."
            )

        if billing_period.landlord != meter_reader_profile.landlord:
            raise serializers.ValidationError(
                "This billing period does not belong to your landlord."
            )

        if not meter.tenant:
            raise serializers.ValidationError(
                "This meter is not assigned to any tenant."
            )

        is_assigned = MeterReaderAssignment.objects.filter(
            meter_reader=meter_reader_profile,
            meter=meter,
        ).exists()

        if not is_assigned:
            raise serializers.ValidationError(
                "You are not assigned to read this meter."
            )

        if MeterReading.objects.filter(
            billing_period=billing_period,
            meter=meter,
        ).exists():
            raise serializers.ValidationError(
                "A reading has already been submitted for this meter in this billing period."
            )

        previous_reading = meter.last_reading

        if current_reading < previous_reading:
            raise serializers.ValidationError(
                "Current reading cannot be lower than previous reading."
            )

        return attrs

    def create(self, validated_data):
        request = self.context.get("request")
        meter = validated_data["meter"]
        current_reading = validated_data["current_reading"]

        previous_reading = meter.last_reading
        consumption = current_reading - previous_reading

        is_flagged = False
        anomaly_note = validated_data.get("anomaly_note", "")

        # Simple abnormal consumption logic for MVP.
        # We can improve this later using average historical usage.
        if consumption > 1000:
            is_flagged = True
            anomaly_note = anomaly_note or "High consumption detected."

        if previous_reading > 0 and consumption > previous_reading * 2:
            is_flagged = True
            anomaly_note = anomaly_note or "Consumption unusually higher than previous reading."

        reading = MeterReading.objects.create(
            billing_period=validated_data["billing_period"],
            meter=meter,
            tenant=meter.tenant,
            submitted_by=request.user,
            previous_reading=previous_reading,
            current_reading=current_reading,
            consumption=consumption,
            photo=validated_data.get("photo"),
            anomaly_note=anomaly_note,
            is_flagged=is_flagged,
        )

        # Update meter's last reading after successful submission.
        meter.last_reading = current_reading
        meter.save(update_fields=["last_reading", "updated_at"])

        return reading

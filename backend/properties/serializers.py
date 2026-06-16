from rest_framework import serializers

from .models import Property, Building, Zone, Unit


class PropertySerializer(serializers.ModelSerializer):
    landlord_name = serializers.CharField(
        source="landlord.business_name",
        read_only=True,
    )

    class Meta:
        model = Property
        fields = [
            "id",
            "landlord",
            "landlord_name",
            "name",
            "address",
            "latitude",
            "longitude",
            "created_at",
        ]
        read_only_fields = ["id", "landlord", "landlord_name", "created_at"]


class BuildingSerializer(serializers.ModelSerializer):
    property_name = serializers.CharField(source="property.name", read_only=True)

    class Meta:
        model = Building
        fields = [
            "id",
            "property",
            "property_name",
            "name",
            "created_at",
        ]
        read_only_fields = ["id", "property_name", "created_at"]

    def validate_property(self, value):
        request = self.context.get("request")
        landlord = request.user.landlord_profile

        if value.landlord != landlord:
            raise serializers.ValidationError(
                "You can only create buildings under your own property."
            )

        return value


class ZoneSerializer(serializers.ModelSerializer):
    landlord_name = serializers.CharField(
        source="landlord.business_name",
        read_only=True,
    )

    class Meta:
        model = Zone
        fields = [
            "id",
            "landlord",
            "landlord_name",
            "name",
            "description",
            "created_at",
        ]
        read_only_fields = ["id", "landlord", "landlord_name", "created_at"]


class UnitSerializer(serializers.ModelSerializer):
    building_name = serializers.CharField(source="building.name", read_only=True)
    property_name = serializers.CharField(source="building.property.name", read_only=True)
    tenant_name = serializers.CharField(source="tenant.full_name", read_only=True)

    class Meta:
        model = Unit
        fields = [
            "id",
            "building",
            "building_name",
            "property_name",
            "tenant",
            "tenant_name",
            "unit_number",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "building_name",
            "property_name",
            "tenant_name",
            "created_at",
        ]

    def validate_building(self, value):
        request = self.context.get("request")
        landlord = request.user.landlord_profile

        if value.property.landlord != landlord:
            raise serializers.ValidationError(
                "You can only create units under your own buildings."
            )

        return value

    def validate_tenant(self, value):
        if value is None:
            return value

        request = self.context.get("request")
        landlord = request.user.landlord_profile

        if value.landlord != landlord:
            raise serializers.ValidationError(
                "You can only assign your own tenants to units."
            )

        return value
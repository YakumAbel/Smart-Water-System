from rest_framework import viewsets

from accounts.models import UserRole
from accounts.permissions import IsAdminRole, IsLandlordRole
from .models import Property, Building, Zone, Unit
from .serializers import (
    PropertySerializer,
    BuildingSerializer,
    ZoneSerializer,
    UnitSerializer,
)


class PropertyViewSet(viewsets.ModelViewSet):
    serializer_class = PropertySerializer

    filterset_fields = [
        "landlord",
        "created_at",
    ]
    search_fields = [
        "name",
        "address",
        "landlord__business_name",
    ]
    ordering_fields = [
        "id",
        "name",
        "created_at",
    ]
    ordering = ["-created_at"]

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsLandlordRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        user = self.request.user

        if getattr(user, "role", None) == UserRole.LANDLORD:
            return Property.objects.filter(
                landlord=user.landlord_profile
            ).select_related("landlord")

        return Property.objects.select_related("landlord").all()

    def perform_create(self, serializer):
        serializer.save(landlord=self.request.user.landlord_profile)


class BuildingViewSet(viewsets.ModelViewSet):
    serializer_class = BuildingSerializer

    filterset_fields = [
        "property",
        "created_at",
    ]
    search_fields = [
        "name",
        "property__name",
        "property__landlord__business_name",
    ]
    ordering_fields = [
        "id",
        "name",
        "created_at",
    ]
    ordering = ["-created_at"]

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsLandlordRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        user = self.request.user

        if getattr(user, "role", None) == UserRole.LANDLORD:
            return Building.objects.filter(
                property__landlord=user.landlord_profile
            ).select_related("property", "property__landlord")

        return Building.objects.select_related("property", "property__landlord").all()


class ZoneViewSet(viewsets.ModelViewSet):
    serializer_class = ZoneSerializer

    filterset_fields = [
        "landlord",
        "created_at",
    ]
    search_fields = [
        "name",
        "description",
        "landlord__business_name",
    ]
    ordering_fields = [
        "id",
        "name",
        "created_at",
    ]
    ordering = ["-created_at"]

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsLandlordRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        user = self.request.user

        if getattr(user, "role", None) == UserRole.LANDLORD:
            return Zone.objects.filter(
                landlord=user.landlord_profile
            ).select_related("landlord")

        return Zone.objects.select_related("landlord").all()

    def perform_create(self, serializer):
        serializer.save(landlord=self.request.user.landlord_profile)


class UnitViewSet(viewsets.ModelViewSet):
    serializer_class = UnitSerializer

    filterset_fields = [
        "building",
        "tenant",
        "created_at",
    ]
    search_fields = [
        "unit_number",
        "building__name",
        "building__property__name",
        "tenant__full_name",
        "tenant__phone_number",
    ]
    ordering_fields = [
        "id",
        "unit_number",
        "created_at",
    ]
    ordering = ["-created_at"]

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsLandlordRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        user = self.request.user

        if getattr(user, "role", None) == UserRole.LANDLORD:
            return Unit.objects.filter(
                building__property__landlord=user.landlord_profile
            ).select_related(
                "building",
                "building__property",
                "building__property__landlord",
                "tenant",
            )

        return Unit.objects.select_related(
            "building",
            "building__property",
            "building__property__landlord",
            "tenant",
        ).all()

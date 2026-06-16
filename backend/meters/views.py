from rest_framework import mixins, viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from accounts.models import UserRole
from accounts.permissions import IsAdminRole, IsLandlordRole, IsMeterReaderRole
from .models import (
    Meter,
    MeterReaderProfile,
    MeterReaderAssignment,
    MeterReading,
)
from .serializers import (
    MeterSerializer,
    MeterReaderProfileSerializer,
    CreateMeterReaderProfileSerializer,
    MeterReaderAssignmentSerializer,
    MeterReadingSerializer,
)


class MeterViewSet(viewsets.ModelViewSet):
    serializer_class = MeterSerializer

    filterset_fields = [
        "landlord",
        "meter_type",
        "status",
        "property",
        "zone",
        "unit",
        "tenant",
        "created_at",
    ]
    search_fields = [
        "meter_number",
        "tenant__full_name",
        "tenant__phone_number",
        "landlord__business_name",
        "property__name",
        "zone__name",
        "unit__unit_number",
    ]
    ordering_fields = [
        "id",
        "meter_number",
        "meter_type",
        "status",
        "last_reading",
        "installation_date",
        "created_at",
        "updated_at",
    ]
    ordering = ["-created_at"]

    def get_permissions(self):
        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsLandlordRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        if user_role == UserRole.METER_READER:
            return [IsMeterReaderRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Meter.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            return Meter.objects.filter(
                landlord=user.landlord_profile
            ).select_related(
                "landlord",
                "property",
                "zone",
                "unit",
                "tenant",
            )

        if user_role == UserRole.METER_READER:
            try:
                meter_reader_profile = user.meter_reader_profile
            except Exception:
                return Meter.objects.none()

            return Meter.objects.filter(
                reader_assignments__meter_reader=meter_reader_profile
            ).select_related(
                "landlord",
                "property",
                "zone",
                "unit",
                "tenant",
            ).distinct()

        return Meter.objects.select_related(
            "landlord",
            "property",
            "zone",
            "unit",
            "tenant",
        ).all()


class MeterReaderProfileViewSet(viewsets.ModelViewSet):
    queryset = MeterReaderProfile.objects.select_related("landlord", "user").all()

    filterset_fields = [
        "landlord",
        "status",
        "created_at",
    ]
    search_fields = [
        "full_name",
        "phone_number",
        "email",
        "user__username",
        "landlord__business_name",
    ]
    ordering_fields = [
        "id",
        "full_name",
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
    
    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsLandlordRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        if user_role == UserRole.METER_READER:
            return [IsMeterReaderRole()]

        return [IsAdminRole()]
    
    def get_queryset(self):
        user = self.request.user

        if user.role == UserRole.LANDLORD:
            return MeterReaderProfile.objects.filter(
            landlord=user.landlord_profile
        )

        if user.role == UserRole.METER_READER:
            return MeterReaderProfile.objects.filter(
            user=user
        )

        return MeterReaderProfile.objects.all()

    def get_queryset(self):
        user = self.request.user

        if getattr(user, "role", None) == UserRole.LANDLORD:
            return MeterReaderProfile.objects.filter(
                landlord=user.landlord_profile
            ).select_related("landlord", "user")

        return MeterReaderProfile.objects.select_related("landlord", "user").all()

    def get_serializer_class(self):
        if self.action == "create":
            return CreateMeterReaderProfileSerializer

        return MeterReaderProfileSerializer


class MeterReaderAssignmentViewSet(viewsets.ModelViewSet):
    serializer_class = MeterReaderAssignmentSerializer

    filterset_fields = [
        "meter_reader",
        "meter",
        "assigned_by",
        "assigned_at",
    ]
    search_fields = [
        "meter_reader__full_name",
        "meter_reader__phone_number",
        "meter__meter_number",
        "assigned_by__username",
    ]
    ordering_fields = [
        "id",
        "assigned_at",
    ]
    ordering = ["-assigned_at"]
    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsLandlordRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        return [IsAdminRole()]
    
    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsLandlordRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        if user_role == UserRole.METER_READER:
            return [IsMeterReaderRole()]
        return [IsAdminRole()]

    def get_queryset(self):
        user = self.request.user

        if user.role == UserRole.LANDLORD:
            return MeterReaderAssignment.objects.filter(
            meter_reader__landlord=user.landlord_profile
        ).select_related(
            "meter_reader",
            "meter",
            "assigned_by",
        )

        if user.role == UserRole.METER_READER:
            return MeterReaderAssignment.objects.filter(
            meter_reader=user.meter_reader_profile
        ).select_related(
            "meter_reader",
            "meter",
            "assigned_by",
        )

        return MeterReaderAssignment.objects.select_related(
        "meter_reader",
        "meter",
        "assigned_by",
    ).all()

        return MeterReaderAssignment.objects.select_related(
            "meter_reader",
            "meter",
            "assigned_by",
        ).all()

class MeterReadingViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = MeterReadingSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    filterset_fields = [
        "billing_period",
        "meter",
        "tenant",
        "submitted_by",
        "is_flagged",
        "submitted_at",
    ]
    search_fields = [
        "meter__meter_number",
        "tenant__full_name",
        "tenant__phone_number",
        "submitted_by__username",
        "billing_period__name",
        "anomaly_note",
    ]
    ordering_fields = [
        "id",
        "previous_reading",
        "current_reading",
        "consumption",
        "submitted_at",
    ]
    ordering = ["-submitted_at"]

    def get_permissions(self):
        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        if self.action == "create":
            return [IsMeterReaderRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        if user_role == UserRole.METER_READER:
            return [IsMeterReaderRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return MeterReading.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            return MeterReading.objects.filter(
                billing_period__landlord=user.landlord_profile
            ).select_related(
                "billing_period",
                "meter",
                "tenant",
                "submitted_by",
            )

        if user_role == UserRole.METER_READER:
            try:
                meter_reader_profile = user.meter_reader_profile
            except Exception:
                return MeterReading.objects.none()

            return MeterReading.objects.filter(
                meter__reader_assignments__meter_reader=meter_reader_profile
            ).select_related(
                "billing_period",
                "meter",
                "tenant",
                "submitted_by",
            ).distinct()

        return MeterReading.objects.select_related(
            "billing_period",
            "meter",
            "tenant",
            "submitted_by",
        ).all()
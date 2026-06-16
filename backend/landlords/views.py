from django.shortcuts import render

from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsAdminRole, IsLandlordRole
from .models import Landlord
from .serializers import LandlordSerializer, CreateLandlordSerializer, UpdateLandlordSerializer

from audit.models import AuditAction
from audit.services import log_audit_event


class LandlordViewSet(viewsets.ModelViewSet):
    queryset = (
    Landlord.objects
    .select_related("user")
    .prefetch_related(
        "category_assignments__category"
    )
)

    filterset_fields = [
        "status",
        "created_at",
    ]
    search_fields = [
        "business_name",
        "contact_phone",
        "contact_email",
        "user__username",
        "user__email",
    ]
    ordering_fields = [
        "id",
        "business_name",
        "created_at",
        "updated_at",
    ]
    ordering = ["-created_at"]

    def get_permissions(self):
        if self.action in ["list", "create", "retrieve", "update", "partial_update", "destroy"]:
            return [IsAdminRole()]
        if self.action == "me":
            return [IsLandlordRole()]
        return [IsAdminRole()]

    def get_serializer_class(self):
        if self.action == "create":
            return CreateLandlordSerializer

        if self.action in [
            "update",
             "partial_update",
            ]:
            return UpdateLandlordSerializer

        return LandlordSerializer


    @action(detail=False, methods=["get"])
    def me(self, request):
        landlord = request.user.landlord_profile
        serializer = LandlordSerializer(landlord)
        return Response(serializer.data)
    def perform_create(self, serializer):
        landlord = serializer.save()

        log_audit_event(
            request=self.request,
            landlord=landlord,
            action=AuditAction.CREATE,
            description=f"Created landlord: {landlord.business_name}",
            instance=landlord,
            metadata={
                "landlord_id": landlord.id,
                "business_name": landlord.business_name,
           },
        )


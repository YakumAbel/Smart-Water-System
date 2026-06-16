from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.models import UserRole
from accounts.permissions import IsAdminRole, IsLandlordRole, IsTenantRole, IsMeterReaderRole, IsAdminOrLandlordRole

from .models import (
    BillingCategory,
    LandlordBillingCategory,
    BillingPeriod,
    BillingPeriodStatus,
    Bill,
    PenaltyRule,
    Penalty,
    Invoice,
)
from .serializers import (
    BillingCategorySerializer,
    LandlordBillingCategorySerializer,
    BillingPeriodSerializer,
    BillSerializer,
    PenaltyRuleSerializer,
    PenaltySerializer,
    InvoiceSerializer,
    CreateInvoiceSerializer,
)
from .services import (
    apply_overdue_penalties,
    create_invoice_for_bill,
    generate_bills_for_period,
)
from audit.models import AuditAction
from audit.services import log_audit_event


class BillingCategoryViewSet(viewsets.ModelViewSet):
    serializer_class = BillingCategorySerializer
    permission_classes = [IsAdminOrLandlordRole]

    filterset_fields = [
        "is_active",
        "created_at",
    ]

    search_fields = [
        "name",
        "description",
    ]

    ordering_fields = [
        "id",
        "name",
        "water_tariff_per_unit",
        "fixed_charge",
        "service_fee",
        "vat_percentage",
        "created_at",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):
        user = self.request.user

        queryset = BillingCategory.objects.all()

        # Admin
        if (
            user.role == UserRole.ADMIN
            or user.is_superuser
        ):
            return queryset.order_by("-created_at")

        # Landlord
        if user.role == UserRole.LANDLORD:
            landlord = getattr(user, "landlord", None)

            if not landlord:
                return BillingCategory.objects.none()

            return queryset.filter(
                landlord_assignments__landlord=landlord,
                landlord_assignments__is_active=True,
                is_active=True,
            ).distinct().order_by("-created_at")

        return BillingCategory.objects.none()


class LandlordBillingCategoryViewSet(viewsets.ModelViewSet):
    serializer_class = LandlordBillingCategorySerializer

    filterset_fields = [
        "landlord",
        "category",
        "is_active",
        "created_at",
    ]
    search_fields = [
        "landlord__business_name",
        "category__name",
    ]
    ordering_fields = [
        "id",
        "created_at",
    ]
    ordering = ["-created_at"]
    def get_permissions(self):
        """
        Permissions:
        - Admin can create, update, delete, list and retrieve all landlord-category assignments.
        - Landlord can only list/retrieve their own assigned categories.
        - Anonymous users are denied, but this method must not crash during Swagger schema generation.
        """

        # During schema generation, drf-spectacular may call this view as AnonymousUser.
        # Return a safe permission class so schema generation does not crash.
        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        user = self.request.user
        user_role = getattr(user, "role", None)

        if self.action in ["list", "retrieve"]:
            if user.is_authenticated and user_role == UserRole.LANDLORD:
                return [IsLandlordRole()]
            return [IsAdminRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        """
        Queryset isolation:
        - Admin sees all assignments.
        - Landlord sees only their own assigned categories.
        """

        # Avoid database/profile issues during Swagger schema generation.
        if getattr(self, "swagger_fake_view", False):
            return LandlordBillingCategory.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user.is_authenticated and user_role == UserRole.LANDLORD:
            return LandlordBillingCategory.objects.filter(
                landlord=user.landlord_profile
            ).select_related("landlord", "category")

        return LandlordBillingCategory.objects.all().select_related(
            "landlord",
            "category",
        )
class BillingPeriodViewSet(viewsets.ModelViewSet):
    serializer_class = BillingPeriodSerializer

    filterset_fields = [
        "landlord",
        "status",
        "start_date",
        "end_date",
        "due_date",
        "created_at",
    ]
    search_fields = [
        "name",
        "landlord__business_name",
    ]
    ordering_fields = [
        "id",
        "name",
        "start_date",
        "end_date",
        "due_date",
        "status",
        "created_at",
    ]
    ordering = ["-start_date", "-created_at"]
    def get_permissions(self):
        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        if self.action in [
            "create",
            "update",
            "partial_update",
            "destroy",
            "open",
            "close",
            "generate_bills",
          ]:
            return [IsLandlordRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        if user_role == UserRole.METER_READER:
            return [IsMeterReaderRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return BillingPeriod.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            return BillingPeriod.objects.filter(
                landlord=user.landlord_profile
            ).select_related("landlord")

        if user_role == UserRole.METER_READER:
            try:
                profile = user.meter_reader_profile

                return BillingPeriod.objects.filter(
                landlord=profile.landlord,
                status=BillingPeriodStatus.OPEN,
            ).select_related("landlord")

            except Exception:
                return BillingPeriod.objects.none()

        return BillingPeriod.objects.select_related(
        "landlord"
    ).all()

    def perform_create(self, serializer):
        serializer.save(landlord=self.request.user.landlord_profile)

    @action(detail=True, methods=["post"])
    def open(self, request, pk=None):
        billing_period = self.get_object()

        if billing_period.status != BillingPeriodStatus.DRAFT:
            return Response(
                {
                    "detail": "Only draft billing periods can be opened."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        billing_period.open_period()

        serializer = self.get_serializer(billing_period)
        return Response(serializer.data)

    @action(detail=True, methods=["post"])
    def close(self, request, pk=None):
        billing_period = self.get_object()

        if billing_period.status != BillingPeriodStatus.OPEN:
            return Response(
                {
                    "detail": "Only open billing periods can be closed."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        billing_period.close_period()

        serializer = self.get_serializer(billing_period)
        return Response(serializer.data)
    @action(
        detail=True,
        methods=["post"],
        url_path="generate-bills",
    )
    def generate_bills(self, request, pk=None):
        billing_period = self.get_object()

        if billing_period.status != BillingPeriodStatus.CLOSED:
            return Response(
                {
                    "detail": "Bills can only be generated for a closed billing period."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            result = generate_bills_for_period(billing_period)
            log_audit_event(
                request=request,
                landlord=billing_period.landlord,
                action=AuditAction.GENERATE_BILLS,
                description=f"Generated bills for billing period: {billing_period.name}",
                instance=billing_period,
                metadata=result,
            )
        except ValueError as exc:
            return Response(
                {
                    "detail": str(exc),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            result,
            status=status.HTTP_201_CREATED,
        )
    
class BillViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BillSerializer

    filterset_fields = [
        "landlord",
        "tenant",
        "billing_period",
        "meter",
        "status",
        "due_date",
        "generated_at",
    ]
    search_fields = [
        "tenant__full_name",
        "tenant__phone_number",
        "billing_period__name",
        "meter__meter_number",
        "landlord__business_name",
    ]
    ordering_fields = [
        "id",
        "consumption",
        "water_charge",
        "total_amount",
        "amount_paid",
        "balance",
        "due_date",
        "status",
        "generated_at",
        "updated_at",
    ]
    ordering = ["-generated_at"]

    def get_permissions(self):
        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        if user_role == UserRole.TENANT:
            return [IsTenantRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Bill.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            return Bill.objects.filter(
                landlord=user.landlord_profile,
            ).select_related(
                "landlord",
                "tenant",
                "billing_period",
                "meter",
                "reading",
            )

        if user_role == UserRole.TENANT:
            return Bill.objects.filter(
                tenant=user.tenant_profile,
            ).select_related(
                "landlord",
                "tenant",
                "billing_period",
                "meter",
                "reading",
            )

        return Bill.objects.select_related(
            "landlord",
            "tenant",
            "billing_period",
            "meter",
            "reading",
        ).all()
    
class PenaltyRuleViewSet(viewsets.ModelViewSet):
    serializer_class = PenaltyRuleSerializer

    filterset_fields = [
        "landlord",
        "penalty_type",
        "is_recurring",
        "is_active",
        "created_at",
    ]
    search_fields = [
        "name",
        "landlord__business_name",
    ]
    ordering_fields = [
        "id",
        "name",
        "fixed_amount",
        "percentage",
        "grace_days",
        "recurrence_days",
        "created_at",
    ]
    ordering = ["-created_at"]

    def get_permissions(self):
        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        if self.action in [
            "create",
            "update",
            "partial_update",
            "destroy",
        ]:
            return [IsLandlordRole()]

        user_role = getattr(self.request.user, "role", None)

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return PenaltyRule.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            return PenaltyRule.objects.filter(
                landlord=user.landlord_profile,
            ).select_related(
                "landlord",
            )

        return PenaltyRule.objects.select_related(
            "landlord",
        ).all()

    def perform_create(self, serializer):
        serializer.save(
            landlord=self.request.user.landlord_profile,
        )


class PenaltyViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PenaltySerializer

    filterset_fields = [
        "landlord",
        "bill",
        "rule",
        "applied_at",
    ]
    search_fields = [
        "bill__tenant__full_name",
        "bill__tenant__phone_number",
        "rule__name",
        "landlord__business_name",
        "description",
    ]
    ordering_fields = [
        "id",
        "amount",
        "applied_at",
    ]
    ordering = ["-applied_at"]
    def get_permissions(self):
        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        user_role = getattr(self.request.user, "role", None)

        if self.action == "apply_overdue":
            if user_role == UserRole.LANDLORD:
                return [IsLandlordRole()]
            return [IsAdminRole()]

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        if user_role == UserRole.TENANT:
            return [IsTenantRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Penalty.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            return Penalty.objects.filter(
                landlord=user.landlord_profile,
            ).select_related(
                "landlord",
                "bill",
                "bill__tenant",
                "rule",
            )

        if user_role == UserRole.TENANT:
            return Penalty.objects.filter(
                bill__tenant=user.tenant_profile,
            ).select_related(
                "landlord",
                "bill",
                "bill__tenant",
                "rule",
            )

        return Penalty.objects.select_related(
            "landlord",
            "bill",
            "bill__tenant",
            "rule",
        ).all()

    @action(
        detail=False,
        methods=["post"],
        url_path="apply-overdue",
    )
    def apply_overdue(self, request):
        user = request.user
        user_role = getattr(user, "role", None)

        landlord = None

        if user_role == UserRole.LANDLORD:
            landlord = user.landlord_profile

        result = apply_overdue_penalties(
            landlord=landlord,
        )

        log_audit_event(
            request=request,
            landlord=landlord,
            action=AuditAction.APPLY_PENALTIES,
            description="Applied overdue penalties.",
            metadata=result,
        )

        return Response(
            result,
            status=status.HTTP_200_OK,
        )
    
class InvoiceViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = InvoiceSerializer

    filterset_fields = [
        "landlord",
        "tenant",
        "bill",
        "status",
        "issue_date",
        "due_date",
        "created_at",
    ]
    search_fields = [
        "invoice_number",
        "tenant__full_name",
        "tenant__phone_number",
        "landlord__business_name",
        "bill__billing_period__name",
        "bill__meter__meter_number",
    ]
    ordering_fields = [
        "id",
        "invoice_number",
        "issue_date",
        "due_date",
        "status",
        "created_at",
        "updated_at",
    ]
    ordering = ["-created_at"]

    def get_permissions(self):
        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        user_role = getattr(self.request.user, "role", None)

        if self.action == "create_invoice":
            if user_role == UserRole.LANDLORD:
                return [IsLandlordRole()]
            return [IsAdminRole()]

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        if user_role == UserRole.TENANT:
            return [IsTenantRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Invoice.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            return Invoice.objects.filter(
                landlord=user.landlord_profile,
            ).select_related(
                "landlord",
                "tenant",
                "bill",
                "bill__billing_period",
                "bill__meter",
            )

        if user_role == UserRole.TENANT:
            return Invoice.objects.filter(
                tenant=user.tenant_profile,
            ).select_related(
                "landlord",
                "tenant",
                "bill",
                "bill__billing_period",
                "bill__meter",
            )

        return Invoice.objects.select_related(
            "landlord",
            "tenant",
            "bill",
            "bill__billing_period",
            "bill__meter",
        ).all()

    @action(
        detail=False,
        methods=["post"],
        url_path="create-invoice",
    )
    def create_invoice(self, request):
        serializer = CreateInvoiceSerializer(
            data=request.data,
            context={
                "request": request,
            },
        )
        serializer.is_valid(raise_exception=True)

        bill = serializer.validated_data["bill"]
        notes = serializer.validated_data.get("notes")

        invoice = create_invoice_for_bill(
            bill=bill,
            notes=notes,
        )
        log_audit_event(
            request=request,
            landlord=invoice.landlord,
            action=AuditAction.CREATE_INVOICE,
            description=f"Created invoice {invoice.invoice_number}",
            instance=invoice,
            metadata={
                "invoice_id": invoice.id,
                "invoice_number": invoice.invoice_number,
                "bill_id": bill.id,
            },
        )

        response_serializer = InvoiceSerializer(invoice)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED,
        )

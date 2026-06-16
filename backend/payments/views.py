from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.models import UserRole
from accounts.permissions import (
    IsAdminRole,
    IsLandlordRole,
    IsTenantRole,
)
from .models import Payment, Receipt
from .serializers import (
    PaymentSerializer,
    PayBillFromWalletSerializer,
    WalletTopUpSerializer,
    ReceiptSerializer,
    CreateReceiptSerializer,
)

from audit.models import AuditAction
from audit.services import log_audit_event


class PaymentViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PaymentSerializer

    filterset_fields = [
        "landlord",
        "tenant",
        "bill",
        "payment_type",
        "payment_method",
        "status",
        "recorded_by",
        "created_at",
    ]
    search_fields = [
        "tenant__full_name",
        "tenant__phone_number",
        "landlord__business_name",
        "reference",
        "notes",
        "recorded_by__username",
    ]
    ordering_fields = [
        "id",
        "amount",
        "payment_type",
        "payment_method",
        "status",
        "created_at",
    ]
    ordering = ["-created_at"]

    def get_permissions(self):
        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        user_role = getattr(self.request.user, "role", None)

        if self.action == "wallet_topup":
            if user_role == UserRole.LANDLORD:
                return [IsLandlordRole()]
            return [IsAdminRole()]

        if self.action == "pay_bill_from_wallet":
            if user_role == UserRole.LANDLORD:
                return [IsLandlordRole()]
            if user_role == UserRole.TENANT:
                return [IsTenantRole()]
            return [IsAdminRole()]

        if user_role == UserRole.LANDLORD:
            return [IsLandlordRole()]

        if user_role == UserRole.TENANT:
            return [IsTenantRole()]

        return [IsAdminRole()]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Payment.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            return Payment.objects.filter(
                landlord=user.landlord_profile,
            ).select_related(
                "landlord",
                "tenant",
                "bill",
                "bill__billing_period",
                "wallet_transaction",
                "recorded_by",
            )

        if user_role == UserRole.TENANT:
            return Payment.objects.filter(
                tenant=user.tenant_profile,
            ).select_related(
                "landlord",
                "tenant",
                "bill",
                "bill__billing_period",
                "wallet_transaction",
                "recorded_by",
            )

        return Payment.objects.select_related(
            "landlord",
            "tenant",
            "bill",
            "bill__billing_period",
            "wallet_transaction",
            "recorded_by",
        ).all()

    @action(
        detail=False,
        methods=["post"],
        url_path="wallet-topup",
    )
    def wallet_topup(self, request):
        serializer = WalletTopUpSerializer(
            data=request.data,
            context={
                "request": request,
            },
        )
        serializer.is_valid(raise_exception=True)

        try:
            payment = serializer.save()

            log_audit_event(
                request=request,
                landlord=payment.landlord,
                action=AuditAction.WALLET_TOPUP,
                description=f"Wallet top-up for {payment.tenant.full_name}: {payment.amount}",
                instance=payment,
                metadata={
                   "payment_id": payment.id,
                   "tenant_id": payment.tenant.id,
                   "amount": str(payment.amount),
                   "payment_method": payment.payment_method,
                   "reference": payment.reference,
          },
)
        except ValueError as exc:
            return Response(
                {
                    "detail": str(exc),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        response_serializer = PaymentSerializer(payment)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED,
        )

    @action(
        detail=False,
        methods=["post"],
        url_path="pay-bill-from-wallet",
    )
    def pay_bill_from_wallet(self, request):
        serializer = PayBillFromWalletSerializer(
            data=request.data,
            context={
                "request": request,
            },
        )
        serializer.is_valid(raise_exception=True)

        try:
            payment = serializer.save()
        except ValueError as exc:
            return Response(
                {
                    "detail": str(exc),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        response_serializer = PaymentSerializer(payment)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED,
        )

class ReceiptViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ReceiptSerializer

    filterset_fields = [
        "landlord",
        "tenant",
        "payment",
        "bill",
        "status",
        "issued_at",
    ]
    search_fields = [
        "receipt_number",
        "tenant__full_name",
        "tenant__phone_number",
        "landlord__business_name",
        "payment__reference",
        "bill__billing_period__name",
    ]
    ordering_fields = [
        "id",
        "receipt_number",
        "amount",
        "status",
        "issued_at",
    ]
    ordering = ["-issued_at"]
    def get_permissions(self):
        if getattr(self, "swagger_fake_view", False):
            return [IsAdminRole()]

        user_role = getattr(self.request.user, "role", None)

        if self.action == "create_receipt":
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
            return Receipt.objects.none()

        user = self.request.user
        user_role = getattr(user, "role", None)

        if user_role == UserRole.LANDLORD:
            return Receipt.objects.filter(
                landlord=user.landlord_profile,
            ).select_related(
                "landlord",
                "tenant",
                "payment",
                "bill",
                "bill__billing_period",
            )

        if user_role == UserRole.TENANT:
            return Receipt.objects.filter(
                tenant=user.tenant_profile,
            ).select_related(
                "landlord",
                "tenant",
                "payment",
                "bill",
                "bill__billing_period",
            )

        return Receipt.objects.select_related(
            "landlord",
            "tenant",
            "payment",
            "bill",
            "bill__billing_period",
        ).all()

    @action(
        detail=False,
        methods=["post"],
        url_path="create-receipt",
    )
    def create_receipt(self, request):
        serializer = CreateReceiptSerializer(
            data=request.data,
            context={
                "request": request,
            },
        )
        serializer.is_valid(raise_exception=True)

        try:
            receipt = serializer.save()
            log_audit_event(
                request=request,
                landlord=receipt.landlord,
                action=AuditAction.CREATE_RECEIPT,
                description=f"Created receipt {receipt.receipt_number}",
                instance=receipt,
                metadata={
                    "receipt_id": receipt.id,
                    "receipt_number": receipt.receipt_number,
                    "payment_id": receipt.payment.id,
                    "bill_id": receipt.bill.id if receipt.bill else None,
                    "amount": str(receipt.amount),
    },
)
        except ValueError as exc:
            return Response(
                {
                    "detail": str(exc),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        response_serializer = ReceiptSerializer(receipt)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED,
        )

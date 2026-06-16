from decimal import Decimal, ROUND_HALF_UP

from django.db import transaction

from billing.models import Bill, BillStatus
from wallets.models import (
    TenantWallet,
    WalletTransaction,
    WalletTransactionType,
)

from .models import (
    Payment,
    PaymentMethod,
    PaymentStatus,
    PaymentType,
    Receipt,
)


def money(value):
    return Decimal(value).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def update_bill_after_payment(bill, amount):
    amount = money(amount)

    if amount <= Decimal("0.00"):
        raise ValueError("Payment amount must be greater than zero.")

    if bill.balance <= Decimal("0.00"):
        raise ValueError("This bill is already fully paid.")

    if amount > bill.balance:
        raise ValueError("Payment amount cannot be greater than bill balance.")

    bill.amount_paid = money(bill.amount_paid + amount)
    bill.balance = money(bill.total_amount - bill.amount_paid)

    if bill.balance == Decimal("0.00"):
        bill.status = BillStatus.PAID
    elif bill.amount_paid > Decimal("0.00"):
        bill.status = BillStatus.PARTIALLY_PAID
    else:
        bill.status = BillStatus.UNPAID

    bill.save(
        update_fields=[
            "amount_paid",
            "balance",
            "status",
            "updated_at",
        ]
    )

    return bill


@transaction.atomic
def top_up_wallet(
    tenant,
    amount,
    payment_method,
    reference=None,
    notes=None,
    recorded_by=None,
):
    amount = money(amount)

    if amount <= Decimal("0.00"):
        raise ValueError("Top-up amount must be greater than zero.")

    wallet, _ = TenantWallet.objects.select_for_update().get_or_create(
        tenant=tenant,
    )

    wallet.balance = money(wallet.balance + amount)
    wallet.save(
        update_fields=[
            "balance",
            "updated_at",
        ]
    )

    wallet_transaction = WalletTransaction.objects.create(
        wallet=wallet,
        transaction_type=WalletTransactionType.CREDIT,
        amount=amount,
        description=notes or "Wallet top-up",
        reference=reference,
    )

    payment = Payment.objects.create(
        landlord=tenant.landlord,
        tenant=tenant,
        wallet_transaction=wallet_transaction,
        payment_type=PaymentType.WALLET_TOPUP,
        payment_method=payment_method,
        status=PaymentStatus.COMPLETED,
        amount=amount,
        reference=reference,
        notes=notes,
        recorded_by=recorded_by,
    )

    create_receipt_for_payment(payment)
    return payment


@transaction.atomic
def pay_bill_from_wallet(
    bill,
    amount=None,
    reference=None,
    notes=None,
    recorded_by=None,
):
    bill = Bill.objects.select_for_update().get(id=bill.id)

    wallet, _ = TenantWallet.objects.select_for_update().get_or_create(
        tenant=bill.tenant,
    )

    if bill.balance <= Decimal("0.00"):
        raise ValueError("This bill is already fully paid.")

    if wallet.balance <= Decimal("0.00"):
        raise ValueError("Tenant wallet has insufficient balance.")

    if amount is None:
        amount = min(wallet.balance, bill.balance)
    else:
        amount = money(amount)

    if amount <= Decimal("0.00"):
        raise ValueError("Payment amount must be greater than zero.")

    if amount > bill.balance:
        raise ValueError("Payment amount cannot be greater than bill balance.")

    if amount > wallet.balance:
        raise ValueError("Tenant wallet has insufficient balance.")

    wallet.balance = money(wallet.balance - amount)
    wallet.save(
        update_fields=[
            "balance",
            "updated_at",
        ]
    )

    wallet_transaction = WalletTransaction.objects.create(
        wallet=wallet,
        transaction_type=WalletTransactionType.BILL_DEDUCTION,
        amount=amount,
        description=notes or f"Wallet payment for bill {bill.id}",
        reference=reference or f"BILL-PAY-{bill.id}",
    )

    update_bill_after_payment(
        bill=bill,
        amount=amount,
    )

    payment = Payment.objects.create(
        landlord=bill.landlord,
        tenant=bill.tenant,
        bill=bill,
        wallet_transaction=wallet_transaction,
        payment_type=PaymentType.BILL_PAYMENT,
        payment_method=PaymentMethod.WALLET,
        status=PaymentStatus.COMPLETED,
        amount=amount,
        reference=reference or f"BILL-PAY-{bill.id}",
        notes=notes,
        recorded_by=recorded_by,
    )

    create_receipt_for_payment(payment)
    return payment

@transaction.atomic
def create_receipt_for_payment(payment, notes=None):
    """
    Create a receipt for a completed payment.

    Rules:
    - One receipt per payment.
    - Payment must be completed.
    - If receipt already exists, return existing receipt.
    """

    existing_receipt = getattr(payment, "receipt", None)

    if existing_receipt:
        return existing_receipt

    if payment.status != PaymentStatus.COMPLETED:
        raise ValueError("Receipts can only be issued for completed payments.")

    receipt = Receipt.objects.create(
        landlord=payment.landlord,
        tenant=payment.tenant,
        payment=payment,
        bill=payment.bill,
        amount=payment.amount,
        notes=notes or payment.notes,
    )

    receipt.receipt_number = f"RCT-{receipt.issued_at.year}-{receipt.id:06d}"
    receipt.save(update_fields=["receipt_number"])

    return receipt
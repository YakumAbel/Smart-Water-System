from decimal import Decimal, ROUND_HALF_UP

from django.db import transaction

from meters.models import MeterReading
from wallets.models import TenantWallet, WalletTransaction, WalletTransactionType

from .models import (
    Bill,
    BillStatus,
    BillingPeriodStatus,
    Invoice,
    Penalty,
    PenaltyRule,
    PenaltyType,
)
from django.utils import timezone
from datetime import timedelta
from notifications.models import Notification, NotificationChannel, NotificationType
from notifications.services import create_notification


def money(value):
    return Decimal(value).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


@transaction.atomic
def generate_bills_for_period(billing_period):
    """
    Generate bills for all meter readings under a closed billing period.

    Rules:
    - Billing period must be CLOSED.
    - One bill per reading.
    - Existing bills are skipped.
    - Tenant category controls tariff.
    - Tenant wallet balance is auto-deducted.
    """

    if billing_period.status != BillingPeriodStatus.CLOSED:
        raise ValueError("Bills can only be generated for a closed billing period.")

    readings = MeterReading.objects.filter(
        billing_period=billing_period,
    ).select_related(
        "meter",
        "tenant",
        "tenant__category",
        "billing_period",
    )

    created_bills = []
    skipped_readings = 0

    for reading in readings:
        if Bill.objects.filter(reading=reading).exists():
            skipped_readings += 1
            continue

        tenant = reading.tenant
        meter = reading.meter
        category = tenant.category

        consumption = money(reading.consumption)

        water_charge = money(consumption * category.water_tariff_per_unit)
        fixed_charge = money(category.fixed_charge)
        service_fee = money(category.service_fee)

        subtotal = money(water_charge + fixed_charge + service_fee)
        vat_amount = money(subtotal * category.vat_percentage / Decimal("100.00"))

        penalty_amount = Decimal("0.00")
        total_amount = money(subtotal + vat_amount + penalty_amount)

        wallet, _ = TenantWallet.objects.select_for_update().get_or_create(
            tenant=tenant,
        )

        deduction_amount = Decimal("0.00")

        if wallet.balance > Decimal("0.00"):
            if wallet.balance >= total_amount:
                deduction_amount = total_amount
            else:
                deduction_amount = wallet.balance

        amount_paid = money(deduction_amount)
        balance = money(total_amount - amount_paid)

        if balance == Decimal("0.00"):
            bill_status = BillStatus.PAID
        elif amount_paid > Decimal("0.00"):
            bill_status = BillStatus.PARTIALLY_PAID
        else:
            bill_status = BillStatus.UNPAID

        bill = Bill.objects.create(
            landlord=billing_period.landlord,
            tenant=tenant,
            billing_period=billing_period,
            meter=meter,
            reading=reading,
            consumption=consumption,
            water_charge=water_charge,
            fixed_charge=fixed_charge,
            service_fee=service_fee,
            vat_amount=vat_amount,
            penalty_amount=penalty_amount,
            total_amount=total_amount,
            amount_paid=amount_paid,
            balance=balance,
            due_date=billing_period.due_date,
            status=bill_status,
        )

        if deduction_amount > Decimal("0.00"):
            wallet.balance = money(wallet.balance - deduction_amount)
            wallet.save(
                update_fields=[
                    "balance",
                    "updated_at",
                ]
            )

            WalletTransaction.objects.create(
                wallet=wallet,
                transaction_type=WalletTransactionType.BILL_DEDUCTION,
                amount=amount_paid,
                description=f"Auto deduction for bill {bill.id} - {billing_period.name}",
                reference=f"BILL-{bill.id}",
            )
        # Automatically create invoice for the finalized bill
        create_invoice_for_bill(bill)
        created_bills.append(bill)

    billing_period.mark_processed()

    return {
        "created_count": len(created_bills),
        "skipped_count": skipped_readings,
        "billing_period_id": billing_period.id,
        "billing_period_status": billing_period.status,
    }

def calculate_penalty_amount(bill, rule):
    if rule.penalty_type == PenaltyType.FIXED:
        return money(rule.fixed_amount)

    if rule.penalty_type == PenaltyType.PERCENTAGE:
        return money(bill.balance * rule.percentage / Decimal("100.00"))

    return Decimal("0.00")


def can_apply_penalty_to_bill(bill, rule, today):
    if bill.status in [
        BillStatus.PAID,
        BillStatus.CANCELLED,
    ]:
        return False

    if bill.balance <= Decimal("0.00"):
        return False

    penalty_start_date = bill.due_date + timezone.timedelta(days=rule.grace_days)

    if today <= penalty_start_date:
        return False

    existing_penalties = Penalty.objects.filter(
        bill=bill,
        rule=rule,
    ).order_by("-applied_at")

    if not rule.is_recurring:
        return not existing_penalties.exists()

    last_penalty = existing_penalties.first()

    if not last_penalty:
        return True

    next_allowed_date = last_penalty.applied_at.date() + timezone.timedelta(
        days=rule.recurrence_days,
    )

    return today >= next_allowed_date


@transaction.atomic
def apply_overdue_penalties(landlord=None):
    """
    Apply penalties to overdue unpaid/partially paid bills.

    If landlord is provided, penalties are applied only for that landlord.
    If landlord is None, penalties are applied system-wide.
    """

    today = timezone.localdate()

    bills = Bill.objects.select_for_update().filter(
        status__in=[
            BillStatus.UNPAID,
            BillStatus.PARTIALLY_PAID,
            BillStatus.OVERDUE,
        ],
        due_date__lt=today,
        balance__gt=Decimal("0.00"),
    ).select_related(
        "landlord",
        "tenant",
        "billing_period",
        "meter",
    )

    if landlord is not None:
        bills = bills.filter(
            landlord=landlord,
        )

    created_penalties = []
    skipped_count = 0

    for bill in bills:
        rules = PenaltyRule.objects.filter(
            landlord=bill.landlord,
            is_active=True,
        )

        if not rules.exists():
            bill.status = BillStatus.OVERDUE
            bill.save(
                update_fields=[
                    "status",
                    "updated_at",
                ]
            )
            skipped_count += 1
            continue

        for rule in rules:
            if not can_apply_penalty_to_bill(
                bill=bill,
                rule=rule,
                today=today,
            ):
                skipped_count += 1
                continue

            penalty_amount = calculate_penalty_amount(
                bill=bill,
                rule=rule,
            )

            if penalty_amount <= Decimal("0.00"):
                skipped_count += 1
                continue

            penalty = Penalty.objects.create(
                landlord=bill.landlord,
                bill=bill,
                rule=rule,
                amount=penalty_amount,
                description=f"Penalty applied using rule: {rule.name}",
            )

            bill.penalty_amount = money(bill.penalty_amount + penalty_amount)
            bill.total_amount = money(bill.total_amount + penalty_amount)
            bill.balance = money(bill.balance + penalty_amount)
            bill.status = BillStatus.OVERDUE
            bill.save(
                update_fields=[
                    "penalty_amount",
                    "total_amount",
                    "balance",
                    "status",
                    "updated_at",
                ]
            )

            created_penalties.append(penalty)

    return {
        "created_count": len(created_penalties),
        "skipped_count": skipped_count,
    }

@transaction.atomic
def create_invoice_for_bill(bill, notes=None):
    """
    Create an invoice for a bill.

    Rules:
    - One invoice per bill.
    - If invoice already exists, return existing invoice.
    - Invoice number is generated after creation using invoice ID.
    """

    existing_invoice = getattr(bill, "invoice", None)

    if existing_invoice:
        return existing_invoice

    invoice = Invoice.objects.create(
        landlord=bill.landlord,
        tenant=bill.tenant,
        bill=bill,
        due_date=bill.due_date,
        notes=notes,
    )

    invoice.invoice_number = f"INV-{invoice.created_at.year}-{invoice.id:06d}"
    invoice.save(update_fields=["invoice_number", "updated_at"])

    return invoice

def create_bill_due_reminders(
    days_before_due=3,
    landlord=None,
    channel=NotificationChannel.IN_APP,
):
    """
    Create bill due reminder notifications.

    Rules:
    - Finds bills due in X days.
    - Only unpaid/partially paid/overdue bills with balance > 0.
    - Avoids duplicate reminder for the same bill/channel/type on the same day.
    """

    today = timezone.localdate()
    target_due_date = today + timedelta(days=days_before_due)

    bills = Bill.objects.filter(
        due_date=target_due_date,
        balance__gt=Decimal("0.00"),
        status__in=[
            BillStatus.UNPAID,
            BillStatus.PARTIALLY_PAID,
            BillStatus.OVERDUE,
        ],
    ).select_related(
        "landlord",
        "tenant",
        "tenant__user",
        "billing_period",
        "meter",
    )

    if landlord is not None:
        bills = bills.filter(landlord=landlord)

    created_count = 0
    skipped_count = 0

    for bill in bills:
        already_exists = Notification.objects.filter(
            bill=bill,
            tenant=bill.tenant,
            notification_type=NotificationType.BILL_REMINDER,
            channel=channel,
            created_at__date=today,
        ).exists()

        if already_exists:
            skipped_count += 1
            continue

        create_notification(
            landlord=bill.landlord,
            tenant=bill.tenant,
            user=bill.tenant.user,
            notification_type=NotificationType.BILL_REMINDER,
            channel=channel,
            subject=f"Bill Due Reminder #{bill.id}",
            message=(
                f"Dear {bill.tenant.full_name}, your water bill "
                f"for {bill.billing_period.name} is due on {bill.due_date}. "
                f"Outstanding balance: {bill.balance}."
            ),
            context={
                "tenant_name": bill.tenant.full_name,
                "bill_id": bill.id,
                "billing_period": bill.billing_period.name,
                "balance": bill.balance,
                "due_date": bill.due_date,
            },
            bill=bill,
        )

        created_count += 1

    return {
        "created_count": created_count,
        "skipped_count": skipped_count,
        "days_before_due": days_before_due,
        "target_due_date": str(target_due_date),
    }
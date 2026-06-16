from decimal import Decimal

from django.db.models import Count, Sum

from billing.models import Bill, BillStatus
from landlords.models import Landlord
from meters.models import Meter, MeterReaderProfile, MeterReading, MeterStatus
from notifications.models import Notification
from payments.models import Payment, PaymentStatus
from properties.models import Building, Property, Unit
from tenants.models import Tenant
from wallets.models import TenantWallet


def decimal_or_zero(value):
    if value is None:
        return Decimal("0.00")
    return value


def count_bills(queryset):
    return {
        "total_bills": queryset.count(),
        "paid_bills": queryset.filter(status=BillStatus.PAID).count(),
        "unpaid_bills": queryset.filter(status=BillStatus.UNPAID).count(),
        "partially_paid_bills": queryset.filter(status=BillStatus.PARTIALLY_PAID).count(),
        "overdue_bills": queryset.filter(status=BillStatus.OVERDUE).count(),
        "cancelled_bills": queryset.filter(status=BillStatus.CANCELLED).count(),
    }


def money_summary(bills_queryset, wallets_queryset, payments_queryset):
    bill_totals = bills_queryset.aggregate(
        total_billed=Sum("total_amount"),
        total_paid=Sum("amount_paid"),
        outstanding_balance=Sum("balance"),
    )

    wallet_totals = wallets_queryset.aggregate(
        total_wallet_balance=Sum("balance"),
    )

    payment_totals = payments_queryset.filter(
        status=PaymentStatus.COMPLETED,
    ).aggregate(
        total_revenue_collected=Sum("amount"),
    )

    return {
        "total_billed": decimal_or_zero(bill_totals["total_billed"]),
        "total_paid": decimal_or_zero(bill_totals["total_paid"]),
        "outstanding_balance": decimal_or_zero(bill_totals["outstanding_balance"]),
        "total_wallet_balance": decimal_or_zero(wallet_totals["total_wallet_balance"]),
        "total_revenue_collected": decimal_or_zero(payment_totals["total_revenue_collected"]),
    }


def meter_summary(meters_queryset):
    return {
        "total_meters": meters_queryset.count(),
        "assigned_meters": meters_queryset.filter(status=MeterStatus.ASSIGNED).count(),
        "available_meters": meters_queryset.filter(status=MeterStatus.AVAILABLE).count(),
        "faulty_meters": meters_queryset.filter(status=MeterStatus.FAULTY).count(),
        "inactive_meters": meters_queryset.filter(status=MeterStatus.INACTIVE).count(),
        "suspended_meters": meters_queryset.filter(status=MeterStatus.SUSPENDED).count(),
    }


def consumption_summary(readings_queryset):
    totals = readings_queryset.aggregate(
        total_consumption=Sum("consumption"),
    )

    return {
        "total_consumption": decimal_or_zero(totals["total_consumption"]),
        "total_readings": readings_queryset.count(),
        "flagged_readings": readings_queryset.filter(is_flagged=True).count(),
    }


def recent_bills_data(bills_queryset, limit=5):
    bills = bills_queryset.select_related(
        "tenant",
        "billing_period",
        "meter",
    ).order_by("-generated_at")[:limit]

    return [
        {
            "id": bill.id,
            "tenant_name": bill.tenant.full_name,
            "billing_period": bill.billing_period.name,
            "meter_number": bill.meter.meter_number,
            "total_amount": bill.total_amount,
            "amount_paid": bill.amount_paid,
            "balance": bill.balance,
            "status": bill.status,
            "due_date": bill.due_date,
        }
        for bill in bills
    ]


def recent_payments_data(payments_queryset, limit=5):
    payments = payments_queryset.select_related(
        "tenant",
    ).order_by("-created_at")[:limit]

    return [
        {
            "id": payment.id,
            "tenant_name": payment.tenant.full_name,
            "payment_type": payment.payment_type,
            "payment_method": payment.payment_method,
            "amount": payment.amount,
            "reference": payment.reference,
            "created_at": payment.created_at,
        }
        for payment in payments
    ]


def recent_notifications_data(notifications_queryset, limit=5):
    notifications = notifications_queryset.order_by("-created_at")[:limit]

    return [
        {
            "id": notification.id,
            "notification_type": notification.notification_type,
            "channel": notification.channel,
            "subject": notification.subject,
            "status": notification.status,
            "is_read": notification.is_read,
            "created_at": notification.created_at,
        }
        for notification in notifications
    ]


def get_admin_dashboard_data():
    bills = Bill.objects.all()
    wallets = TenantWallet.objects.all()
    payments = Payment.objects.all()
    meters = Meter.objects.all()
    readings = MeterReading.objects.all()

    return {
        "total_landlords": Landlord.objects.count(),
        "total_tenants": Tenant.objects.count(),
        "total_properties": Property.objects.count(),
        "total_meters": meters.count(),
        "total_meter_readers": MeterReaderProfile.objects.count(),

        "money": money_summary(
            bills_queryset=bills,
            wallets_queryset=wallets,
            payments_queryset=payments,
        ),
        "bills": count_bills(bills),
        "meters": meter_summary(meters),
        "consumption": consumption_summary(readings),

        "recent_bills": recent_bills_data(bills),
        "recent_payments": recent_payments_data(payments),
    }


def get_landlord_dashboard_data(landlord):
    tenants = Tenant.objects.filter(landlord=landlord)
    bills = Bill.objects.filter(landlord=landlord)
    wallets = TenantWallet.objects.filter(tenant__landlord=landlord)
    payments = Payment.objects.filter(landlord=landlord)
    meters = Meter.objects.filter(landlord=landlord)
    readings = MeterReading.objects.filter(billing_period__landlord=landlord)
    notifications = Notification.objects.filter(landlord=landlord)

    return {
        "landlord_id": landlord.id,
        "landlord_name": landlord.business_name,

        "total_tenants": tenants.count(),
        "total_properties": Property.objects.filter(landlord=landlord).count(),
        "total_buildings": Building.objects.filter(property__landlord=landlord).count(),
        "total_units": Unit.objects.filter(building__property__landlord=landlord).count(),
        "total_meters": meters.count(),
        "total_meter_readers": MeterReaderProfile.objects.filter(landlord=landlord).count(),

        "money": money_summary(
            bills_queryset=bills,
            wallets_queryset=wallets,
            payments_queryset=payments,
        ),
        "bills": count_bills(bills),
        "meters": meter_summary(meters),
        "consumption": consumption_summary(readings),

        "recent_bills": recent_bills_data(bills),
        "recent_payments": recent_payments_data(payments),
        "recent_notifications": recent_notifications_data(notifications),
    }


def get_tenant_dashboard_data(tenant):
    bills = Bill.objects.filter(tenant=tenant)
    wallets = TenantWallet.objects.filter(tenant=tenant)
    payments = Payment.objects.filter(tenant=tenant)
    readings = MeterReading.objects.filter(tenant=tenant)
    notifications = Notification.objects.filter(tenant=tenant)

    wallet = getattr(tenant, "wallet", None)
    wallet_balance = wallet.balance if wallet else Decimal("0.00")

    return {
        "tenant_id": tenant.id,
        "tenant_name": tenant.full_name,
        "landlord_name": tenant.landlord.business_name,
        "wallet_balance": wallet_balance,

        "money": money_summary(
            bills_queryset=bills,
            wallets_queryset=wallets,
            payments_queryset=payments,
        ),
        "bills": count_bills(bills),
        "consumption": consumption_summary(readings),

        "recent_bills": recent_bills_data(bills),
        "recent_payments": recent_payments_data(payments),
        "recent_notifications": recent_notifications_data(notifications),
    }
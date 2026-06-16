from rest_framework import serializers


class DashboardMoneySerializer(serializers.Serializer):
    total_billed = serializers.DecimalField(max_digits=14, decimal_places=2)
    total_paid = serializers.DecimalField(max_digits=14, decimal_places=2)
    outstanding_balance = serializers.DecimalField(max_digits=14, decimal_places=2)
    total_wallet_balance = serializers.DecimalField(max_digits=14, decimal_places=2)
    total_revenue_collected = serializers.DecimalField(max_digits=14, decimal_places=2)


class BillStatusSummarySerializer(serializers.Serializer):
    total_bills = serializers.IntegerField()
    paid_bills = serializers.IntegerField()
    unpaid_bills = serializers.IntegerField()
    partially_paid_bills = serializers.IntegerField()
    overdue_bills = serializers.IntegerField()
    cancelled_bills = serializers.IntegerField()


class MeterSummarySerializer(serializers.Serializer):
    total_meters = serializers.IntegerField()
    assigned_meters = serializers.IntegerField()
    available_meters = serializers.IntegerField()
    faulty_meters = serializers.IntegerField()
    inactive_meters = serializers.IntegerField()
    suspended_meters = serializers.IntegerField()


class ConsumptionSummarySerializer(serializers.Serializer):
    total_consumption = serializers.DecimalField(max_digits=14, decimal_places=2)
    total_readings = serializers.IntegerField()
    flagged_readings = serializers.IntegerField()


class RecentBillSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    tenant_name = serializers.CharField()
    billing_period = serializers.CharField()
    meter_number = serializers.CharField()
    total_amount = serializers.DecimalField(max_digits=12, decimal_places=2)
    amount_paid = serializers.DecimalField(max_digits=12, decimal_places=2)
    balance = serializers.DecimalField(max_digits=12, decimal_places=2)
    status = serializers.CharField()
    due_date = serializers.DateField()


class RecentPaymentSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    tenant_name = serializers.CharField()
    payment_type = serializers.CharField()
    payment_method = serializers.CharField()
    amount = serializers.DecimalField(max_digits=12, decimal_places=2)
    reference = serializers.CharField(allow_null=True, allow_blank=True)
    created_at = serializers.DateTimeField()


class RecentNotificationSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    notification_type = serializers.CharField()
    channel = serializers.CharField()
    subject = serializers.CharField(allow_null=True, allow_blank=True)
    status = serializers.CharField()
    is_read = serializers.BooleanField()
    created_at = serializers.DateTimeField()


class AdminDashboardSerializer(serializers.Serializer):
    total_landlords = serializers.IntegerField()
    total_tenants = serializers.IntegerField()
    total_properties = serializers.IntegerField()
    total_meters = serializers.IntegerField()
    total_meter_readers = serializers.IntegerField()

    money = DashboardMoneySerializer()
    bills = BillStatusSummarySerializer()
    meters = MeterSummarySerializer()
    consumption = ConsumptionSummarySerializer()

    recent_bills = RecentBillSerializer(many=True)
    recent_payments = RecentPaymentSerializer(many=True)


class LandlordDashboardSerializer(serializers.Serializer):
    landlord_id = serializers.IntegerField()
    landlord_name = serializers.CharField()

    total_tenants = serializers.IntegerField()
    total_properties = serializers.IntegerField()
    total_buildings = serializers.IntegerField()
    total_units = serializers.IntegerField()
    total_meters = serializers.IntegerField()
    total_meter_readers = serializers.IntegerField()

    money = DashboardMoneySerializer()
    bills = BillStatusSummarySerializer()
    meters = MeterSummarySerializer()
    consumption = ConsumptionSummarySerializer()

    recent_bills = RecentBillSerializer(many=True)
    recent_payments = RecentPaymentSerializer(many=True)
    recent_notifications = RecentNotificationSerializer(many=True)


class TenantDashboardSerializer(serializers.Serializer):
    tenant_id = serializers.IntegerField()
    tenant_name = serializers.CharField()
    landlord_name = serializers.CharField()
    wallet_balance = serializers.DecimalField(max_digits=12, decimal_places=2)

    money = DashboardMoneySerializer()
    bills = BillStatusSummarySerializer()
    consumption = ConsumptionSummarySerializer()

    recent_bills = RecentBillSerializer(many=True)
    recent_payments = RecentPaymentSerializer(many=True)
    recent_notifications = RecentNotificationSerializer(many=True)
export interface MoneySummary {
  total_billed: string;
  total_paid: string;
  outstanding_balance: string;
  total_wallet_balance: string;
  total_revenue_collected: string;
}

export interface BillsSummary {
  total_bills: number;
  paid_bills: number;
  unpaid_bills: number;
  partially_paid_bills: number;
  overdue_bills: number;
  cancelled_bills: number;
}

export interface MetersSummary {
  total_meters: number;
  assigned_meters: number;
  available_meters: number;
  faulty_meters: number;
  inactive_meters: number;
  suspended_meters: number;
}

export interface ConsumptionSummary {
  total_consumption: string;
  total_readings: number;
  flagged_readings: number;
}

export interface RecentBill {
  id: number;
  tenant_name: string;
  billing_period: string;
  meter_number: string;
  total_amount: string;
  amount_paid: string;
  balance: string;
  status: string;
  due_date: string;
}

export interface RecentPayment {
  id: number;
  tenant_name: string;
  payment_type: string;
  payment_method: string;
  amount: string;
  reference: string | null;
  created_at: string;
}

export interface RecentNotification {
  id: number;
  notification_type: string;
  channel: string;
  subject: string | null;
  status: string;
  is_read: boolean;
  created_at: string;
}

export interface AdminDashboardResponse {
  total_landlords: number;
  total_tenants: number;
  total_properties: number;
  total_meters: number;
  total_meter_readers: number;
  money: MoneySummary;
  bills: BillsSummary;
  meters: MetersSummary;
  consumption: ConsumptionSummary;
  recent_bills: RecentBill[];
  recent_payments: RecentPayment[];
}

export interface LandlordDashboardResponse {
  landlord_id: number;
  landlord_name: string;
  total_tenants: number;
  total_properties: number;
  total_buildings: number;
  total_units: number;
  total_meters: number;
  total_meter_readers: number;
  money: MoneySummary;
  bills: BillsSummary;
  meters: MetersSummary;
  consumption: ConsumptionSummary;
  recent_bills: RecentBill[];
  recent_payments: RecentPayment[];
  recent_notifications: RecentNotification[];
}

export interface TenantDashboardResponse {
  tenant_id: number;
  tenant_name: string;
  landlord_name: string;
  wallet_balance: string;
  money: MoneySummary;
  bills: BillsSummary;
  consumption: ConsumptionSummary;
  recent_bills: RecentBill[];
  recent_payments: RecentPayment[];
  recent_notifications: RecentNotification[];
}

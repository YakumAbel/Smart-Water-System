import type { AuthUser } from "./auth";

export interface LandlordCategory {
  id: number;
  name: string;
}

export interface Landlord {
  id: number;
  user: AuthUser;

  business_name: string;
  contact_phone: string;
  contact_email: string | null;
  address: string | null;

  status:
    | "ACTIVE"
    | "INACTIVE"
    | "SUSPENDED";

  categories: LandlordCategory[];

  created_at: string;
  updated_at: string;
}
export interface BillingCategory {
  id: number;

  name: string;

  description: string | null;

  water_tariff_per_unit: string;

  fixed_charge: string;

  service_fee: string;

  vat_percentage: string;

  penalty_default_percentage: string;

  is_active: boolean;

  created_at: string;
}

export interface LandlordBillingCategory {
  id: number;
  landlord: number;
  landlord_name: string;
  category: number;
  category_name: string;
  is_active: boolean;
  created_at: string;
}

export interface Tenant {
  id: number;
  user: AuthUser;
  landlord: number;
  landlord_name: string;
  category: number;
  category_name: string;
  full_name: string;
  phone_number: string;
  email: string | null;
  status: "ACTIVE" | "SUSPENDED" | "DISCONNECTED" | "MOVED_OUT";
  wallet_balance: string;
  created_at: string;
  updated_at: string;
}

export interface Property {
  id: number;
  landlord: number;
  landlord_name: string;
  name: string;
  address: string | null;
  latitude: string | null;
  longitude: string | null;
  created_at: string;
}

export interface Building {
  id: number;
  property: number;
  property_name: string;
  name: string;
  created_at: string;
}

export interface Unit {
  id: number;
  building: number;
  building_name: string;
  property_name: string;
  tenant: number | null;
  tenant_name: string;
  unit_number: string;
  created_at: string;
}

export interface Zone {
  id: number;
  landlord: number;
  landlord_name: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface Meter {
  id: number;
  landlord: number;
  landlord_name: string;
  meter_number: string;
  meter_type: "PREPAID" | "POSTPAID";
  status:
    | "AVAILABLE"
    | "ASSIGNED"
    | "FAULTY"
    | "INACTIVE"
    | "SUSPENDED";
  property: number | null;
  property_name: string;
  zone: number | null;
  zone_name: string;
  unit: number | null;
  unit_number: string;
  tenant: number | null;
  tenant_name: string;
  installation_date: string | null;
  last_reading: string;
  latitude: string | null;
  longitude: string | null;
  created_at: string;
  updated_at: string;
}

export interface Bill {
  id: number;
  landlord: number;
  landlord_name: string;
  tenant: number;
  tenant_name: string;
  tenant_phone: string;
  billing_period: number;
  billing_period_name: string;
  meter: number;
  meter_number: string;
  reading: number;
  consumption: string;
  water_charge: string;
  fixed_charge: string;
  service_fee: string;
  vat_amount: string;
  penalty_amount: string;
  total_amount: string;
  amount_paid: string;
  balance: string;
  due_date: string;
  status:
    | "UNPAID"
    | "PARTIALLY_PAID"
    | "PAID"
    | "OVERDUE"
    | "CANCELLED";
  generated_at: string;
  updated_at: string;
}

export interface Payment {
  id: number;
  landlord: number;
  landlord_name: string;
  tenant: number;
  tenant_name: string;
  tenant_phone: string;
  bill: number | null;
  bill_reference: string;
  wallet_transaction: number | null;
  payment_type: "WALLET_TOPUP" | "BILL_PAYMENT";
  payment_method:
    | "CASH"
    | "MOBILE_MONEY"
    | "BANK_TRANSFER"
    | "CARD"
    | "WALLET";
  status: "PENDING" | "COMPLETED" | "FAILED" | "CANCELLED";
  amount: string;
  reference: string | null;
  notes: string | null;
  recorded_by: number | null;
  recorded_by_username: string;
  created_at: string;
}

export interface TenantWallet {
  id: number;
  tenant: number;
  tenant_name: string;
  tenant_phone: string;
  balance: string;
  created_at: string;
  updated_at: string;
}

export interface WalletTransaction {
  id: number;
  wallet: number;
  tenant_name: string;
  transaction_type:
    | "CREDIT"
    | "DEBIT"
    | "REFUND"
    | "BILL_DEDUCTION";
  amount: string;
  description: string | null;
  reference: string | null;
  created_at: string;
}

export interface Invoice {
  id: number;
  invoice_number: string | null;
  landlord: number;
  landlord_name: string;
  tenant: number;
  tenant_name: string;
  tenant_phone: string;
  bill: number;
  billing_period_name: string;
  meter_number: string;
  issue_date: string;
  due_date: string;
  status: "ISSUED" | "CANCELLED";
  consumption: string;
  water_charge: string;
  fixed_charge: string;
  service_fee: string;
  vat_amount: string;
  penalty_amount: string;
  total_amount: string;
  amount_paid: string;
  balance: string;
  bill_status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Receipt {
  id: number;
  receipt_number: string | null;
  landlord: number;
  landlord_name: string;
  tenant: number;
  tenant_name: string;
  tenant_phone: string;
  payment: number;
  payment_reference: string;
  payment_type: string;
  payment_method: string;
  bill: number | null;
  bill_reference: string;
  amount: string;
  status: "ISSUED" | "CANCELLED";
  notes: string | null;
  issued_at: string;
}

export interface MeterReading {
  id: number;
  billing_period: number;
  billing_period_name: string;
  meter: number;
  meter_number: string;
  tenant: number;
  tenant_name: string;
  submitted_by: number | null;
  submitted_by_username: string;
  previous_reading: string;
  current_reading: string;
  consumption: string;
  photo: string | null;
  anomaly_note: string | null;
  is_flagged: boolean;
  submitted_at: string;
}

export interface Notification {
  id: number;
  landlord: number | null;
  landlord_name: string;
  tenant: number | null;
  tenant_name: string;
  tenant_phone: string;
  user: number | null;
  username: string;
  notification_type:
    | "GENERAL"
    | "BILL_GENERATED"
    | "BILL_REMINDER"
    | "PAYMENT_RECEIVED"
    | "PENALTY_APPLIED"
    | "INVOICE_ISSUED"
    | "RECEIPT_ISSUED"
    | "WALLET_TOPUP";

  channel: "IN_APP" | "SMS" | "WHATSAPP" | "EMAIL";

  subject: string | null;
  message: string;

  status: "PENDING" | "SENT" | "FAILED" | "CANCELLED";

  bill: number | null;
  payment: number | null;
  penalty: number | null;
  invoice: number | null;
  receipt: number | null;

  recipient_phone: string | null;
  recipient_email: string | null;

  sent_at: string | null;
  error_message: string | null;

  is_read: boolean;
  read_at: string | null;

  created_at: string;
}

export interface NotificationTemplate {
  id: number;
  landlord: number | null;
  landlord_name: string;
  name: string;

  notification_type:
    | "GENERAL"
    | "BILL_GENERATED"
    | "BILL_REMINDER"
    | "PAYMENT_RECEIVED"
    | "PENALTY_APPLIED"
    | "INVOICE_ISSUED"
    | "RECEIPT_ISSUED"
    | "WALLET_TOPUP";

  channel: "IN_APP" | "SMS" | "WHATSAPP" | "EMAIL";

  subject: string | null;
  body: string;
  is_active: boolean;

  created_at: string;
  updated_at: string;
}

export interface MeterReaderProfile {
  id: number;
  user: AuthUser;
  landlord: number;
  landlord_name: string;
  full_name: string;
  phone_number: string;
  email: string | null;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
  created_at: string;
}

export interface MeterReaderAssignment {
  id: number;
  meter_reader: number;
  meter_reader_name: string;
  meter: number;
  meter_number: string;
  assigned_by: number | null;
  assigned_at: string;
}

export interface BillingPeriod {
  id: number;
  landlord: number;
  landlord_name: string;
  name: string;
  start_date: string;
  end_date: string;
  due_date: string;
  status: "DRAFT" | "OPEN" | "CLOSED" | "PROCESSED";
  opened_at: string | null;
  closed_at: string | null;
  processed_at: string | null;
  created_at: string;
}

export interface PenaltyRule {
  id: number;
  landlord: number;
  landlord_name: string;
  name: string;
  penalty_type: "FIXED" | "PERCENTAGE";
  fixed_amount: string;
  percentage: string;
  grace_days: number;
  is_recurring: boolean;
  recurrence_days: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Penalty {
  id: number;
  landlord: number;
  landlord_name: string;
  bill: number;
  tenant_name: string;
  tenant_phone: string;
  bill_status: string;
  rule: number;
  rule_name: string;
  amount: string;
  description: string | null;
  applied_at: string;
}

export interface Building {
  id: number;
  property: number;
  property_name: string;
  name: string;
  created_at: string;
}
export interface Unit {
  id: number;
  building: number;
  building_name: string;
  property_name: string;
  tenant: number | null;
  tenant_name: string;
  unit_number: string;
  created_at: string;
}

export interface BuildingPayload {
  property: number;
  name: string;
}

export interface UnitPayload {
  building: number;
  tenant?: number | null;
  unit_number: string;
}

export interface MeterPayload {
  meter_number: string;
  last_reading: string;
  meter_type: "PREPAID" | "POSTPAID";
  status:
    | "AVAILABLE"
    | "ASSIGNED"
    | "FAULTY"
    | "INACTIVE"
    | "SUSPENDED";

  property?: number | null;
  zone?: number | null;
  unit?: number | null;
  tenant?: number | null;

  installation_date?: string | null;

  latitude?: string | null;
  longitude?: string | null;
}

export interface MeterFormData {
  meter_number: string;
  meter_type: "PREPAID" | "POSTPAID";
  status:
    | "AVAILABLE"
    | "ASSIGNED"
    | "FAULTY"
    | "INACTIVE"
    | "SUSPENDED";

  property: number | null;
  unit: number | null;
  tenant: number | null;

  installation_date: string | null;

  latitude: string | null;
  longitude: string | null;
}
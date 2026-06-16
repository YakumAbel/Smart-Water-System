import { api } from "./api";
import type { PaginatedResponse } from "@/types/api";
import type {
  Bill,
  BillingCategory,
  BillingPeriod,
  Invoice,
  Landlord,
  LandlordBillingCategory,
  Meter,
  MeterReaderAssignment,
  MeterReaderProfile,
  MeterReading,
  Notification,
  Payment,
  Penalty,
  PenaltyRule,
  Property,
  Receipt,
  Tenant,
  TenantWallet,
  WalletTransaction,
  Building,
  BuildingPayload,
  Unit,
  UnitPayload,
  MeterPayload,
} from "@/types/resources";


export async function getLandlords(params?: {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
}) {
  const response = await api.get<PaginatedResponse<Landlord>>("/landlords/", {
    params,
  });

  return response.data;
}

export async function getCurrentLandlord() {
  const response = await api.get<Landlord>("/landlords/me/");
  return response.data;
}

export async function getCurrentTenant() {
  const response = await api.get<Tenant>("/tenants/me/");
  return response.data;
}

export async function getProperties(params?: {
  landlord?: number;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<Property>>("/properties/", {
    params,
  });

  return response.data;
}

export async function getTenants(params?: {
  landlord?: number;
  category?: number;
  status?: string;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<Tenant>>("/tenants/", {
    params,
  });

  return response.data;
}

export async function getMeters(params?: {
  landlord?: number;
  property?: number;
  tenant?: number;
  unit?: number;
  zone?: number;
  meter_type?: string;
  status?: string;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<Meter>>("/meters/", {
    params,
  });

  return response.data;
}

export async function getBills(params?: {
  landlord?: number;
  tenant?: number;
  meter?: number;
  billing_period?: number;
  status?: string;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<Bill>>("/bills/", {
    params,
  });

  return response.data;
}

export async function getPayments(params?: {
  landlord?: number;
  tenant?: number;
  bill?: number;
  payment_type?: string;
  payment_method?: string;
  status?: string;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<Payment>>("/payments/", {
    params,
  });

  return response.data;
}

export async function getWallets(params?: {
  tenant?: number;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<TenantWallet>>("/wallets/", {
    params,
  });

  return response.data;
}

export async function getWalletTransactions(params?: {
  wallet?: number;
  transaction_type?: string;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<WalletTransaction>>(
    "/wallet-transactions/",
    {
      params,
    }
  );

  return response.data;
}

export async function getInvoices(params?: {
  landlord?: number;
  tenant?: number;
  bill?: number;
  status?: string;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<Invoice>>("/invoices/", {
    params,
  });

  return response.data;
}

export async function getReceipts(params?: {
  landlord?: number;
  tenant?: number;
  bill?: number;
  payment?: number;
  status?: string;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<Receipt>>("/receipts/", {
    params,
  });

  return response.data;
}

export async function getMeterReadings(params?: {
  tenant?: number;
  meter?: number;
  billing_period?: number;
  submitted_by?: number;
  is_flagged?: boolean;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<MeterReading>>(
    "/meter-readings/",
    {
      params,
    }
  );

  return response.data;
}

export async function getNotifications(params?: {
  landlord?: number;
  tenant?: number;
  user?: number;
  notification_type?: string;
  channel?: string;
  status?: string;
  is_read?: boolean;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<Notification>>(
    "/notifications/",
    {
      params,
    }
  );

  return response.data;
}

export async function getMeterReaderProfiles(params?: {
  landlord?: number;
  status?: string;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<MeterReaderProfile>>(
    "/meter-readers/",
    {
      params,
    }
  );

  return response.data;
}

export async function getMeterReaderAssignments(params?: {
  meter_reader?: number;
  meter?: number;
  assigned_by?: number;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<MeterReaderAssignment>>(
    "/meter-reader-assignments/",
    {
      params,
    }
  );

  return response.data;
}

export async function getBillingPeriods(params?: {
  landlord?: number;
  status?: string;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<BillingPeriod>>(
    "/billing-periods/",
    {
      params,
    }
  );

  return response.data;
}

export async function createMeterReading(data: {
  billing_period: number;
  meter: number;
  current_reading: string;
  anomaly_note?: string | null;
}) {
  const response = await api.post<MeterReading>("/meter-readings/", data);
  return response.data;
}

export async function getPenaltyRules(params?: {
  landlord?: number;
  penalty_type?: string;
  is_active?: boolean;
  is_recurring?: boolean;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<PenaltyRule>>(
    "/penalty-rules/",
    {
      params,
    }
  );

  return response.data;
}

export async function getPenalties(params?: {
  landlord?: number;
  bill?: number;
  rule?: number;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<PaginatedResponse<Penalty>>("/penalties/", {
    params,
  });

  return response.data;
}

export async function applyOverduePenalties() {
  const response = await api.post("/penalties/apply-overdue/", {});
  return response.data;
}

export interface PenaltyRulePayload {
  name: string;
  penalty_type: "FIXED" | "PERCENTAGE";
  fixed_amount: string;
  percentage: string;
  grace_days: number;
  is_recurring: boolean;
  recurrence_days: number;
  is_active: boolean;
}

export async function getPenaltyRule(id: number) {
  const response = await api.get<PenaltyRule>(`/penalty-rules/${id}/`);
  return response.data;
}

export async function createPenaltyRule(data: PenaltyRulePayload) {
  const response = await api.post<PenaltyRule>("/penalty-rules/", data);
  return response.data;
}

export async function updatePenaltyRule(id: number, data: PenaltyRulePayload) {
  const response = await api.put<PenaltyRule>(`/penalty-rules/${id}/`, data);
  return response.data;
}

export async function deletePenaltyRule(id: number) {
  await api.delete(`/penalty-rules/${id}/`);
}

export async function getBill(id: number) {
  const response = await api.get<Bill>(`/bills/${id}/`);
  return response.data;
}

export async function getInvoice(id: number) {
  const response = await api.get<Invoice>(`/invoices/${id}/`);
  return response.data;
}

export async function getReceipt(id: number) {
  const response = await api.get<Receipt>(`/receipts/${id}/`);
  return response.data;
}

export async function getPayment(id: number) {
  const response = await api.get<Payment>(`/payments/${id}/`);
  return response.data;
}

export async function getBillingCategories(params?: {
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<
    PaginatedResponse<BillingCategory>
  >("/billing-categories/", {
    params,
  });

  return response.data;
}

export async function getBillingCategory(id: number) {
  const response = await api.get<BillingCategory>(
    `/billing-categories/${id}/`
  );

  return response.data;
}

export async function getLandlordBillingCategories(params?: {
  landlord?: number;
  category?: number;
  is_active?: boolean;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<
    PaginatedResponse<LandlordBillingCategory>
  >("/landlord-billing-categories/", {
    params,
  });

  return response.data;
}

export async function getLandlordBillingCategory(id: number) {
  const response = await api.get<LandlordBillingCategory>(
    `/landlord-billing-categories/${id}/`
  );

  return response.data;
}

export interface PropertyPayload {
  name: string;
  address?: string | null;
  latitude?: string | null;
  longitude?: string | null;
}

export async function getProperty(id: number) {
  const response = await api.get<Property>(`/properties/${id}/`);
  return response.data;
}

export async function createProperty(data: PropertyPayload) {
  const response = await api.post<Property>("/properties/", data);
  return response.data;
}

export async function updateProperty(
  id: number,
  data: PropertyPayload
) {
  const response = await api.put<Property>(
    `/properties/${id}/`,
    data
  );

  return response.data;
}

export async function deleteProperty(id: number) {
  await api.delete(`/properties/${id}/`);
}

export async function getBuildings(params?: {
  property?: number;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<
    PaginatedResponse<Building>
  >("/buildings/", {
    params,
  });

  return response.data;
}
export async function createBuilding(
  data: BuildingPayload
) {
  const response = await api.post<Building>(
    "/buildings/",
    data
  );

  return response.data;
}
export async function updateBuilding(
  id: number,
  data: BuildingPayload
) {
  const response = await api.put<Building>(
    `/buildings/${id}/`,
    data
  );

  return response.data;
}
export async function deleteBuilding(id: number) {
  await api.delete(`/buildings/${id}/`);
}

export async function getBuilding(id: number) {
  const response = await api.get<Building>(
    `/buildings/${id}/`
  );

  return response.data;
}
export async function getUnits(params?: {
  building?: number;
  tenant?: number;
  page?: number;
  page_size?: number;
  search?: string;
}) {
  const response = await api.get<
    PaginatedResponse<Unit>
  >("/units/", {
    params,
  });

  return response.data;
}
export async function createUnit(
  data: UnitPayload
) {
  const response = await api.post<Unit>(
    "/units/",
    data
  );

  return response.data;
}
export async function updateUnit(
  id: number,
  data: UnitPayload
) {
  const response = await api.put<Unit>(
    `/units/${id}/`,
    data
  );

  return response.data;
}
export async function deleteUnit(id: number) {
  await api.delete(`/units/${id}/`);
}
export async function getUnit(id: number) {
  const response = await api.get<Unit>(
    `/units/${id}/`
  );

  return response.data;
}

export async function createTenant(data: {
  username: string;
  password: string;
  category: number;
  full_name: string;
  phone_number: string;
  email?: string;
}) {
  const response = await api.post<Tenant>(
    "/tenants/",
    data
  );

  return response.data;
}
export async function updateTenant(
  id: number,
  data: {
    category: number;
    full_name: string;
    phone_number: string;
    email?: string;
    status: string;
  }
) {
  const response = await api.put<Tenant>(
    `/tenants/${id}/`,
    data
  );

  return response.data;
}
export async function deleteTenant(id: number) {
  await api.delete(`/tenants/${id}/`);
}
export async function getTenant(id: number) {
  const response = await api.get<Tenant>(
    `/tenants/${id}/`
  );

  return response.data;
}

export async function getMeter(id: number) {
  const response = await api.get<Meter>(
    `/meters/${id}/`
  );

  return response.data;
}

export async function createMeter(
  data: MeterPayload
) {
  const response = await api.post<Meter>(
    "/meters/",
    data
  );

  return response.data;
}
export async function updateMeter(
  id: number,
  data: MeterPayload
) {
  const response = await api.put<Meter>(
    `/meters/${id}/`,
    data
  );

  return response.data;
}
export async function deleteMeter(
  id: number
) {
  await api.delete(
    `/meters/${id}/`
  );
}

export async function createBillingPeriod(data: {
  name: string;
  start_date: string;
  end_date: string;
  due_date: string;
}) {
  const response = await api.post<BillingPeriod>(
    "/billing-periods/",
    data
  );

  return response.data;
}

export async function updateBillingPeriod(
  id: number,
  data: {
    name: string;
    start_date: string;
    end_date: string;
    due_date: string;
  }
) {
  const response = await api.put<BillingPeriod>(
    `/billing-periods/${id}/`,
    data
  );

  return response.data;
}

export async function deleteBillingPeriod(id: number) {
  await api.delete(`/billing-periods/${id}/`);
}

export async function openBillingPeriod(id: number) {
  const response = await api.post(
    `/billing-periods/${id}/open/`,
    {}
  );

  return response.data;
}

export async function closeBillingPeriod(id: number) {
  const response = await api.post(
    `/billing-periods/${id}/close/`,
    {}
  );

  return response.data;
}

export async function generateBills(id: number) {
  const response = await api.post(
    `/billing-periods/${id}/generate-bills/`,
    {}
  );

  return response.data;
}

/* =====================================================
METER READERS
===================================================== */

export async function getMeterReaderProfile(
id: number
) {
const response =
await api.get<MeterReaderProfile>(
`/meter-readers/${id}/`
);

return response.data;
}

export async function createMeterReader(
data: {
username: string;
password: string;
full_name: string;
phone_number: string;
email?: string;
}
) {
const response =
await api.post<MeterReaderProfile>(
"/meter-readers/",
data
);

return response.data;
}

export async function updateMeterReader(
id: number,
data: {
full_name: string;
phone_number: string;
email?: string;
status: string;
}
) {
const response =
await api.put<MeterReaderProfile>(
`/meter-readers/${id}/`,
data
);

return response.data;
}

export async function deleteMeterReader(
id: number
) {
await api.delete(
`/meter-readers/${id}/`
);
}

/* =====================================================
METER READER ASSIGNMENTS
===================================================== */

export async function getMeterReaderAssignment(
id: number
) {
const response =
await api.get<MeterReaderAssignment>(
`/meter-reader-assignments/${id}/`
);

return response.data;
}

export async function assignMeterToReader(
data: {
meter_reader: number;
meter: number;
}
) {
const response =
await api.post<MeterReaderAssignment>(
"/meter-reader-assignments/",
data
);

return response.data;
}

export async function updateMeterReaderAssignment(
id: number,
data: {
meter_reader: number;
meter: number;
}
) {
const response =
await api.put<MeterReaderAssignment>(
`/meter-reader-assignments/${id}/`,
data
);

return response.data;
}

export async function deleteMeterReaderAssignment(
id: number
) {
await api.delete(
`/meter-reader-assignments/${id}/`
);
}

export async function createMeterReaderAssignment(data: {
  meter_reader: number;
  meter: number;
}) {
  const response =
    await api.post<MeterReaderAssignment>(
      "/meter-reader-assignments/",
      data
    );

  return response.data;
}

// ================================
// LANDLORD BILLING CATEGORIES
// ================================

export async function createLandlordBillingCategory(data: {
  landlord: number;
  category: number;
  is_active?: boolean;
}) {
  const response =
    await api.post<LandlordBillingCategory>(
      "/landlord-billing-categories/",
      data
    );

  return response.data;
}

export async function updateLandlordBillingCategory(
  id: number,
  data: {
    landlord: number;
    category: number;
    is_active: boolean;
  }
) {
  const response =
    await api.put<LandlordBillingCategory>(
      `/landlord-billing-categories/${id}/`,
      data
    );

  return response.data;
}

export async function deleteLandlordBillingCategory(
  id: number
) {
  await api.delete(
    `/landlord-billing-categories/${id}/`
  );
}

export async function createBillingCategory(
  payload: {
    name: string;
    description?: string;
    water_tariff_per_unit: number;
    fixed_charge: number;
    service_fee: number;
    vat_percentage: number;
    penalty_default_percentage: number;
    is_active: boolean;
  }
) {
  const response = await api.post(
    "/billing-categories/",
    payload
  );

  return response.data;
}

export async function updateBillingCategory(
  id: number,
  payload: Partial<{
    name: string;
    description: string;
    water_tariff_per_unit: number;
    fixed_charge: number;
    service_fee: number;
    vat_percentage: number;
    penalty_default_percentage: number;
    is_active: boolean;
  }>
) {
  const response = await api.patch(
    `/billing-categories/${id}/`,
    payload
  );

  return response.data;
}

export async function deleteBillingCategory(
  id: number
) {
  await api.delete(
    `/billing-categories/${id}/`
  );
}
// =====================================
// LANDLORDS
// =====================================

export interface CreateLandlordPayload {
  username: string;
  password: string;

  email?: string;
  first_name?: string;
  last_name?: string;

  business_name: string;
  contact_phone: string;
  contact_email?: string;
  address?: string;

  categories: number[];
}

export interface UpdateLandlordPayload {
  business_name: string;
  contact_phone: string;
  contact_email?: string;
  address?: string;

  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";

  categories: number[];
}

export async function getLandlord(id: number) {
  const response = await api.get<Landlord>(
    `/landlords/${id}/`
  );

  return response.data;
}

export async function createLandlord(
  data: CreateLandlordPayload
) {
  const response = await api.post<Landlord>(
    "/landlords/",
    data
  );

  return response.data;
}

export async function updateLandlord(
  id: number,
  data: UpdateLandlordPayload
) {
  const response = await api.put<Landlord>(
    `/landlords/${id}/`,
    data
  );

  return response.data;
}

export async function deleteLandlord(
  id: number
) {
  await api.delete(`/landlords/${id}/`);
}
export async function payBill(
  billId: number
) {
  const response = await api.post(
    `/bills/${billId}/pay/`,
    {}
  );

  return response.data;
}
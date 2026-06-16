import { api } from "./api";
import type {
  AdminDashboardResponse,
  LandlordDashboardResponse,
  TenantDashboardResponse,
} from "@/types/dashboard";

export async function getAdminDashboard(): Promise<AdminDashboardResponse> {
  const response = await api.get<AdminDashboardResponse>("/dashboard/admin/");
  return response.data;
}

export async function getLandlordDashboard(): Promise<LandlordDashboardResponse> {
  const response = await api.get<LandlordDashboardResponse>(
    "/dashboard/landlord/"
  );
  return response.data;
}

export async function getTenantDashboard(): Promise<TenantDashboardResponse> {
  const response = await api.get<TenantDashboardResponse>("/dashboard/tenant/");
  return response.data;
}

export type UserRole = "ADMIN" | "LANDLORD" | "METER_READER" | "TENANT";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  phone_number: string | null;
  first_name: string;
  last_name: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
  date_joined: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
}
import { api } from "./api";
import type { AuthUser, LoginResponse } from "@/types/auth";

export async function loginRequest(
  username: string,
  password: string
): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>("/auth/login/", {
    username,
    password,
  });

  return response.data;
}

export async function getMeRequest(): Promise<AuthUser> {
  const response = await api.get<AuthUser>("/auth/me/");
  return response.data;
}
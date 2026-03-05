import type { AuthUser, AuthResponse } from "@/lib/types/user";
import { apiClient } from "@/lib/api/client";
import { setToken, clearToken } from "./token";

export async function login(email: string, password: string): Promise<AuthResponse> {
  const data = await apiClient<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  if (data.access_token) setToken(data.access_token);
  return data;
}

export async function register(payload: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}): Promise<AuthResponse> {
  const data = await apiClient<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (data.access_token) setToken(data.access_token);
  return data;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    return await apiClient<AuthUser>("/auth/me");
  } catch {
    clearToken();
    return null;
  }
}

export async function logout(): Promise<void> {
  clearToken();
  // Utiliser Next.js router au lieu de window.location
  if (typeof window !== 'undefined') {
    window.location.href = "/";
  }
}

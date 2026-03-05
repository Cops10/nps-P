const getBaseUrl = () =>
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("access_token");
}

import { ErrorHandler } from "@/lib/error/handler";

export async function apiClient<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const base = getBaseUrl();
  const url = path.startsWith("http") ? path : `${base}/api/v1${path}`;
  const token = getToken();

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(url, { ...options, headers });

  if (res.status === 401) {
    if (typeof window !== "undefined") {
      localStorage.removeItem("access_token");
      if (token) window.location.href = "/?auth=login";
    }
    throw new Error("401 - Non autorisé");
  }

  if (!res.ok) {
    try {
      const err = await res.json();
      throw new Error(`${res.status} - ${err.message || res.statusText}`);
    } catch {
      throw new Error(`${res.status} - ${res.statusText}`);
    }
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

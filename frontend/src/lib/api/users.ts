import { apiClient } from "./client";
import type { UserProfile, UpdateUserPayload } from "@/lib/types/user";

export async function getUser(id: string): Promise<UserProfile> {
  return apiClient<UserProfile>(`/users/${id}`);
}

export async function updateUser(
  id: string,
  payload: UpdateUserPayload
): Promise<UserProfile> {
  return apiClient<UserProfile>(`/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

import { apiClient } from "./client";
import type { Resource } from "@/lib/types/course";

export interface CreateResourcePayload {
  title: string;
  description?: string;
  type: "VIDEO" | "PDF" | "QUIZ";
  url: string;
  durationSeconds?: number;
  thumbnailUrl?: string;
  domainIds?: string[];
}

export type UpdateResourcePayload = Partial<CreateResourcePayload>;

export async function getMyResources(): Promise<Resource[]> {
  return apiClient<Resource[]>("/resources/my");
}

export async function getResource(id: string): Promise<Resource> {
  return apiClient<Resource>(`/resources/${id}`);
}

export async function createResource(
  payload: CreateResourcePayload
): Promise<Resource> {
  return apiClient<Resource>("/resources", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateResource(
  id: string,
  payload: UpdateResourcePayload
): Promise<Resource> {
  return apiClient<Resource>(`/resources/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteResource(id: string): Promise<void> {
  await apiClient(`/resources/${id}`, {
    method: "DELETE",
  });
}

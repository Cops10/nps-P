import { apiClient } from "./client";
import type { Domain } from "@/lib/types/course";

export async function getDomains(): Promise<Domain[]> {
  return apiClient<Domain[]>("/domains");
}


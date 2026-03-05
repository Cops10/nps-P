import { apiClient } from "./client";
import type { AuthUser } from "../types/user";

export async function getCurrentUser(): Promise<AuthUser> {
  return apiClient<AuthUser>("/auth/me");
}

export interface CreatorProfile {
  id: string;
  userId: string;
  displayName: string;
  bio?: string | null;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  websiteUrl?: string | null;
}

export interface UniversityProfile {
  id: string;
  userId: string;
  name: string;
  description?: string | null;
  logoUrl?: string | null;
  websiteUrl?: string | null;
  contactEmail?: string | null;
  isVerified: boolean;
}

export type UpdateCreatorProfilePayload = {
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  websiteUrl?: string;
};

export type UpdateUniversityProfilePayload = {
  name?: string;
  description?: string;
  logoUrl?: string;
  websiteUrl?: string;
  contactEmail?: string;
};

export async function getCreatorProfile(): Promise<CreatorProfile | null> {
  try {
    return await apiClient<CreatorProfile>("/me/creator-profile");
  } catch {
    return null;
  }
}

export async function getUniversityProfile(): Promise<UniversityProfile | null> {
  try {
    return await apiClient<UniversityProfile>("/me/university-profile");
  } catch {
    return null;
  }
}

export async function becomeCreator(payload: {
  displayName: string;
  bio?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  websiteUrl?: string;
}): Promise<CreatorProfile> {
  return apiClient<CreatorProfile>("/me/creator-profile", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function becomeUniversity(payload: {
  name: string;
  description?: string;
  logoUrl?: string;
  websiteUrl?: string;
  contactEmail?: string;
}): Promise<UniversityProfile> {
  return apiClient<UniversityProfile>("/me/university-profile", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateCreatorProfile(
  payload: UpdateCreatorProfilePayload
): Promise<CreatorProfile> {
  return apiClient<CreatorProfile>("/me/creator-profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function updateUniversityProfile(
  payload: UpdateUniversityProfilePayload
): Promise<UniversityProfile> {
  return apiClient<UniversityProfile>("/me/university-profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

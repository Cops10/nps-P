/** Rôles utilisateur (alignés backend) */
export type Role = "LEARNER" | "CREATOR" | "UNIVERSITY" | "ADMIN";

/** Utilisateur connecté (réponse GET /api/v1/auth/me) */
export interface AuthUser {
  userId: string;
  email: string;
  role: Role;
}

/** Profil utilisateur complet (réponse GET /api/v1/users/:id) */
export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  bio?: string | null;
  avatarUrl?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Payload PATCH /api/v1/users/:id */
export interface UpdateUserPayload {
  firstName?: string;
  lastName?: string;
  bio?: string | null;
  avatarUrl?: string | null;
}

/** Réponse login / register */
export interface AuthResponse {
  access_token: string;
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: Role;
  };
}

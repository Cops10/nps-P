import { useAuth } from "@/components/providers/AuthProvider";

export { useAuth };

// Hook pour vérifier les rôles
export function useRole() {
  const { user } = useAuth();
  return {
    isLearner: user?.role === "LEARNER",
    isCreator: user?.role === "CREATOR",
    isUniversity: user?.role === "UNIVERSITY",
    isAdmin: user?.role === "ADMIN",
    canCreateContent: ["CREATOR", "UNIVERSITY", "ADMIN"].includes(user?.role || ""),
  };
}

// Hook pour vérifier l'authentification
export function useRequireAuth() {
  const auth = useAuth();
  
  if (!auth.isAuthenticated && !auth.isLoading) {
    throw new Error("User must be authenticated");
  }
  
  return auth;
}

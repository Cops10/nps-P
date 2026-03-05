"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getCurrentUser } from "@/lib/api/me";
import { getToken, clearToken } from "@/lib/auth/token";
import type { AuthUser } from "@/lib/types/user";
import { queryKeys } from "@/lib/query/keys";

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => void;
  refetch: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isInitialized, setIsInitialized] = useState(false);
  const queryClient = useQueryClient();

  const {
    data: user,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: queryKeys.auth.user,
    queryFn: getCurrentUser,
    enabled: !!getToken(),
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  useEffect(() => {
    setIsInitialized(true);
  }, []);

  const logout = () => {
    clearToken();
    queryClient.clear();
    // Invalider toutes les requêtes authentifiées
    queryClient.invalidateQueries({ queryKey: queryKeys.auth.user });
    // Utiliser Next.js router au lieu de window.location
    router.replace("/");
  };

  const isAuthenticated = !!user && !!getToken();

  const value: AuthContextType = {
    user: user || null,
    isLoading: isLoading || !isInitialized,
    isAuthenticated,
    logout,
    refetch,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

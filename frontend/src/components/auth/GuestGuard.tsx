"use client";

import React, { useEffect, useState } from "react";
import { getToken } from "@/lib/auth/token";
import { Spinner } from "@/components/ui/Spinner";
import { useNavigation } from "@/lib/navigation";

interface GuestGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  redirectTo?: string;
}

/** Redirige vers /hub si l'utilisateur est déjà authentifié (login, register, landing). */
export function GuestGuard({ 
  children, 
  fallback = <LoadingFallback />,
  redirectTo = "/hub"
}: GuestGuardProps) {
  const { replace } = useNavigation();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Vérifier l'authentification côté client
    const checkAuth = () => {
      const token = getToken();
      const authenticated = !!token;
      setIsAuthenticated(authenticated);
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      replace(redirectTo);
    }
  }, [isLoading, isAuthenticated, redirectTo, replace]);

  if (isLoading) {
    return fallback;
  }

  if (isAuthenticated) {
    return null; // Redirection en cours
  }

  return <>{children}</>;
}

function LoadingFallback() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <Spinner className="h-8 w-8 text-brand-500" />
      <p className="text-sm text-slate-500">Chargement...</p>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/auth/token";
import { getCurrentUser } from "@/lib/auth/api";
import { Spinner } from "@/components/ui/Spinner";

/** Redirige vers /hub si l'utilisateur est déjà authentifié (login, register, landing). */
export function GuestGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      setChecking(false);
      return;
    }
    getCurrentUser()
      .then((user) => {
        if (user) {
          router.replace("/hub");
        }
      })
      .finally(() => setChecking(false));
  }, [router]);

  if (checking) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <Spinner className="h-8 w-8 text-brand-500" />
        <p className="text-sm text-slate-500">Chargement…</p>
      </div>
    );
  }

  return <>{children}</>;
}

"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { getToken, clearToken } from "@/lib/auth/token";
import { getCurrentUser } from "@/lib/auth/api";
import type { AuthUser } from "@/lib/types/user";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    getCurrentUser()
      .then((u) => {
        if (!u) router.replace("/login");
        else setUser(u);
      })
      .finally(() => setLoading(false));
  }, [router]);

  function handleLogout() {
    clearToken();
    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50">
        <Spinner className="h-8 w-8 text-brand-500" />
        <p className="mt-4 text-sm text-slate-500">Chargement…</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/80 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/hub"
              className={`text-sm font-medium transition-colors ${
                pathname === "/hub"
                  ? "text-brand-600"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Hub
            </Link>
            <Link
              href="/catalogue"
              className={`text-sm font-medium transition-colors ${
                pathname?.startsWith("/catalogue")
                  ? "text-brand-600"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Catalogue
            </Link>
            <Link
              href="/my-courses"
              className={`text-sm font-medium transition-colors ${
                pathname?.startsWith("/my-courses") || pathname?.startsWith("/learn")
                  ? "text-brand-600"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Mes parcours
            </Link>
            {["CREATOR", "UNIVERSITY", "ADMIN"].includes(user.role) && (
              <Link
                href="/studio"
                className={`text-sm font-medium transition-colors ${
                  pathname?.startsWith("/studio")
                    ? "text-brand-600"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Studio
              </Link>
            )}
            <Link
              href="/profile"
              className={`text-sm font-medium transition-colors ${
                pathname?.startsWith("/profile")
                  ? "text-brand-600"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Mon profil
            </Link>
            <span className="hidden sm:inline text-sm text-slate-500 max-w-[140px] truncate">
              {user.email}
            </span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              Déconnexion
            </Button>
          </nav>
        </div>
      </motion.header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">{children}</main>
    </div>
  );
}

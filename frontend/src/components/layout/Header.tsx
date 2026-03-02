"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/Button";
import type { AuthUser } from "@/lib/types/user";
import { logout } from "@/lib/auth/api";

export function Header({ user }: { user: AuthUser | null }) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="flex items-center gap-2 sm:gap-4">
          {user ? (
            <>
              <Link href="/hub">
                <span className="hidden sm:inline text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">
                  Hub
                </span>
              </Link>
              <span className="hidden sm:inline text-sm text-slate-500 max-w-[120px] truncate">
                {user.email}
              </span>
              <Button variant="ghost" size="sm" onClick={() => logout()}>
                Déconnexion
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Connexion
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="primary" size="sm">
                  Créer un compte
                </Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </motion.header>
  );
}

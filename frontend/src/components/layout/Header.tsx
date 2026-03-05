"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/Button";
import { AuthModal } from "@/components/auth/AuthModal";
import type { AuthUser } from "@/lib/types/user";

export function Header({ 
  user, 
  onLogout 
}: { 
  user: AuthUser | null;
  onLogout?: () => void;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"login" | "register">("login");

  const openLoginModal = () => {
    setModalMode("login");
    setIsModalOpen(true);
  };

  const openRegisterModal = () => {
    setModalMode("register");
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const switchToRegister = () => setModalMode("register");
  const switchToLogin = () => setModalMode("login");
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
              <Button variant="ghost" size="sm" onClick={onLogout}>
                Déconnexion
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={openLoginModal}>
                Connexion
              </Button>
              <Button variant="default" size="sm" onClick={openRegisterModal}>
                Créer un compte
              </Button>
            </>
          )}
        </nav>
      </div>
    </motion.header>
      <AuthModal
        isOpen={isModalOpen}
        onClose={closeModal}
        mode={modalMode}
        onSwitchToRegister={switchToRegister}
        onSwitchToLogin={switchToLogin}
      />
  );
}

"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AuthModal } from "./AuthModal";

export function AuthModalController() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");

  useEffect(() => {
    const auth = searchParams?.get("auth");
    if (auth === "login") {
      setMode("login");
      setIsOpen(true);
    } else if (auth === "register") {
      setMode("register");
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }, [searchParams]);

  const close = () => {
    // Remove the auth query param without adding history entry
    router.replace("/");
  };

  const switchToRegister = () => {
    router.replace("/?auth=register");
  };

  const switchToLogin = () => {
    router.replace("/?auth=login");
  };

  return (
    <AuthModal
      isOpen={isOpen}
      onClose={close}
      mode={mode}
      onSwitchToRegister={switchToRegister}
      onSwitchToLogin={switchToLogin}
    />
  );
}

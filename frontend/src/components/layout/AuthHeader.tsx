"use client";

import { useEffect, useState } from "react";
import { Header } from "./Header";
import { getCurrentUser } from "@/lib/auth/api";
import type { AuthUser } from "@/lib/types/user";

export function AuthHeader() {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    getCurrentUser().then(setUser);
  }, []);

  return <Header user={user} />;
}

"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/Button";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const navigation = [
    { href: "/hub", label: "Hub" },
    { href: "/catalogue", label: "Catalogue" },
    { href: "/my-courses", label: "Mes parcours" },
    ...(user && user.role && ["CREATOR", "UNIVERSITY", "ADMIN"].includes(user.role)
      ? [{ href: "/studio", label: "Studio" }]
      : []),
    { href: "/profile", label: "Mon profil" },
  ];

  return (
    <div className="min-h-screen bg-black">
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-50 border-b border-gray-800/60 bg-black/80 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          
          <nav className="flex items-center gap-2 sm:gap-4">
            {navigation.map((item) => {
              const isActive = pathname === item.href || 
                (item.href !== "/hub" && pathname?.startsWith(item.href));
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium transition-colors ${
                    isActive
                      ? "text-brand-400"
                      : "text-gray-300 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            
            <span className="hidden sm:inline text-sm text-gray-400 max-w-[140px] truncate">
              {user && user.email}
            </span>
            
            <Button variant="ghost" size="sm" onClick={logout}>
              Déconnexion
            </Button>
          </nav>
        </div>
      </motion.header>
      
      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        {children}
      </main>
    </div>
  );
}

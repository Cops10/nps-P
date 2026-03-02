"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { motion } from "framer-motion";
import { getCurrentUser } from "@/lib/auth/api";
import { getUser } from "@/lib/api/users";
import type { AuthUser } from "@/lib/types/user";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

export default function PublicProfilePage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const id = params.id;
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    getCurrentUser().then((u) => setCurrentUser(u ?? null));
  }, []);

  const { data: user, isLoading, error } = useQuery({
    queryKey: ["user", id],
    queryFn: () => getUser(id),
    enabled: !!id,
  });

  if (isLoading || !user) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center">
        <Spinner className="h-8 w-8 text-brand-500" />
        <p className="mt-4 text-sm text-slate-500">Chargement du profil…</p>
      </div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-red-800">
          <p className="font-medium">
            {error instanceof Error ? error.message : "Profil introuvable"}
          </p>
        </div>
        <Button variant="outline" onClick={() => router.back()}>
          Retour
        </Button>
      </motion.div>
    );
  }

  const displayName = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email;
  const isOwnProfile = currentUser?.userId === user.id;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between gap-4"
      >
        <Link
          href="/hub"
          className="text-sm font-semibold text-slate-600 transition-colors hover:text-slate-900"
        >
          ← Retour
        </Link>
        {isOwnProfile && (
          <Link
            href="/profile"
            className="inline-flex h-9 items-center justify-center rounded-xl bg-gradient-to-b from-brand-400 to-brand-600 px-4 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition-all hover:from-brand-400 hover:to-brand-500"
          >
            Modifier mon profil
          </Link>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-8 shadow-card sm:flex-row sm:items-start sm:gap-8"
      >
        <Avatar
          src={user.avatarUrl}
          firstName={user.firstName}
          lastName={user.lastName}
          size="lg"
        />
        <div className="mt-6 flex-1 text-center sm:mt-0 sm:text-left">
          <h1 className="text-2xl font-bold text-slate-900">{displayName}</h1>
          <p className="text-slate-600">{user.email}</p>
          <span className="mt-2 inline-block rounded-full bg-brand-100 px-3 py-1 text-sm font-medium text-brand-700">
            {user.role}
          </span>
          {user.bio && (
            <p className="mt-4 text-slate-600 leading-relaxed">{user.bio}</p>
          )}
        </div>
      </motion.div>
    </div>
  );
}

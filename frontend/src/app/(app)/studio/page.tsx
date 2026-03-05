"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { getToken } from "@/lib/auth/token";
import { getCurrentUser } from "@/lib/auth/api";
import { getMyCourses } from "@/lib/api/courses";
import { getCreatorProfile, getUniversityProfile } from "@/lib/api/me";
import type { AuthUser } from "@/lib/types/user";
import type { Role } from "@/lib/types/user";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { CourseList } from "@/features/catalogue/CourseList";

const CAN_ACCESS_STUDIO: Role[] = ["CREATOR", "UNIVERSITY", "ADMIN"];

export default function StudioPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/?auth=login");
      return;
    }
    getCurrentUser().then((u) => setUser(u ?? null));
  }, [router]);

  const { data: courses = [], isLoading, error } = useQuery({
    queryKey: ["courses", "my"],
    queryFn: getMyCourses,
    enabled: !!user && CAN_ACCESS_STUDIO.includes(user.role),
  });

  const { data: creatorProfile } = useQuery({
    queryKey: ["creatorProfile", user?.userId],
    queryFn: getCreatorProfile,
    enabled: !!user && user.role !== "UNIVERSITY",
  });

  const { data: universityProfile } = useQuery({
    queryKey: ["universityProfile", user?.userId],
    queryFn: getUniversityProfile,
    enabled: !!user && user.role !== "CREATOR",
  });

  if (!user) return null;

  const canAccess = CAN_ACCESS_STUDIO.includes(user.role);

  if (!canAccess) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center"
      >
        <h1 className="text-xl font-bold text-amber-900">Studio</h1>
        <p className="mt-2 text-amber-800">
          L&apos;espace Studio est réservé aux créateurs et universités.
        </p>
        <Link href="/hub" className="mt-4 inline-block">
          <Button variant="outline">Retour au hub</Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Studio</h1>
          <p className="mt-2 text-slate-600">
            Gérez vos formations et parcours.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/profile">
            <Button variant="outline">Mon profil</Button>
          </Link>
          <Link href="/studio/resources">
            <Button variant="outline">Ressources</Button>
          </Link>
          <Link href="/studio/courses/new">
            <Button>Nouvelle formation</Button>
          </Link>
        </div>
      </motion.div>

      {(creatorProfile || universityProfile) && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.07 }}
          className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-card"
        >
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Profils Studio
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Ces informations sont utilisées pour présenter vos formations dans le
            catalogue.
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {creatorProfile && (
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Créateur
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {creatorProfile.displayName}
                </p>
                {creatorProfile.bio && (
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {creatorProfile.bio}
                  </p>
                )}
              </div>
            )}
            {universityProfile && (
              <div className="rounded-xl border border-cyan-100 bg-cyan-50/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-cyan-700">
                  Université
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  {universityProfile.name}
                </p>
                {universityProfile.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {universityProfile.description}
                  </p>
                )}
              </div>
            )}
          </div>
          <Link
            href="/profile#studio-profiles"
            className="mt-3 inline-flex text-xs font-medium text-brand-600 hover:underline"
          >
            Gérer mes profils Studio
          </Link>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Mes formations
        </h2>
        <CourseList
          courses={courses}
          isLoading={isLoading}
          error={error}
          baseHref="/studio/courses"
        />
      </motion.div>
    </div>
  );
}

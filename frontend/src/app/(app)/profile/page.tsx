"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { getToken } from "@/lib/auth/token";
import { getCurrentUser } from "@/lib/auth/api";
import { getUser } from "@/lib/api/users";
import { getCreatorProfile, getUniversityProfile } from "@/lib/api/me";
import type { AuthUser } from "@/lib/types/user";
import { queryKeys } from "@/lib/query/keys";
import { Card, CardTitle } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { ProfileForm } from "@/features/profile/ProfileForm";
import { BecomeCreatorForm } from "@/features/profile/BecomeCreatorForm";
import { BecomeUniversityForm } from "@/features/profile/BecomeUniversityForm";
import { CreatorProfileEditForm } from "@/features/profile/CreatorProfileEditForm";
import { UniversityProfileEditForm } from "@/features/profile/UniversityProfileEditForm";

export default function MyProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/?auth=login");
      return;
    }
    getCurrentUser().then((u) => setAuthUser(u ?? null));
  }, [router]);

  const {
    data: user,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.users.byId(authUser?.userId || ''),
    queryFn: () => getUser(authUser!.userId),
    enabled: !!authUser?.userId,
  });

  const { data: creatorProfile } = useQuery({
    queryKey: queryKeys.profiles.creator(authUser?.userId || ''),
    queryFn: getCreatorProfile,
    enabled: !!authUser,
  });

  const { data: universityProfile } = useQuery({
    queryKey: queryKeys.profiles.university(authUser?.userId || ''),
    queryFn: getUniversityProfile,
    enabled: !!authUser,
  });

  function handleSuccess() {
    queryClient.invalidateQueries({ queryKey: queryKeys.users.byId(authUser?.userId || '') });
  }

  function handleProfileCreated() {
    queryClient.invalidateQueries({ queryKey: queryKeys.users.byId(authUser?.userId || '') });
    queryClient.invalidateQueries({ queryKey: queryKeys.profiles.creator(authUser?.userId || '') });
    queryClient.invalidateQueries({ queryKey: queryKeys.profiles.university(authUser?.userId || '') });
    // Utiliser router.refresh au lieu de window.location.reload
    router.refresh();
  }

  const showBecomeCreator =
    !creatorProfile &&
    authUser &&
    authUser.role !== "UNIVERSITY";
  const showBecomeUniversity =
    !universityProfile &&
    authUser &&
    authUser.role !== "CREATOR";

  if (!authUser && !user) return null;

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
        className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-red-800"
      >
        <p className="font-medium">
          {error instanceof Error ? error.message : "Erreur de chargement"}
        </p>
        <button
          onClick={() => refetch()}
          className="mt-3 text-sm font-semibold underline"
        >
          Réessayer
        </button>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-3xl font-bold text-slate-900">Mon profil</h1>
        <p className="mt-2 text-slate-600">
          Gérez vos informations personnelles.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card>
          <CardTitle className="mb-6">Informations</CardTitle>
          <ProfileForm user={user} onSuccess={handleSuccess} />
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-600"
      >
        <p>
          <strong>Email :</strong> {user.email} (non modifiable)
        </p>
        <p className="mt-1">
          <strong>Rôle :</strong> {user.role}
        </p>
      </motion.div>

      {(creatorProfile || universityProfile) && (
        <motion.div
          id="studio-profiles"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="space-y-6"
        >
          <h2 className="text-xl font-semibold text-slate-900">
            Profils Studio
          </h2>
          <p className="text-sm text-slate-600">
            Gérez vos profils créateur et université utilisés dans le Studio.
          </p>
          <div className="grid gap-6 sm:grid-cols-2">
            {creatorProfile && (
              <Card>
                <CardTitle className="mb-4">Profil créateur</CardTitle>
                <CreatorProfileEditForm
                  profile={creatorProfile}
                  onSuccess={handleProfileCreated}
                />
              </Card>
            )}
            {universityProfile && (
              <Card>
                <CardTitle className="mb-4">Profil université</CardTitle>
                <UniversityProfileEditForm
                  profile={universityProfile}
                  onSuccess={handleProfileCreated}
                />
              </Card>
            )}
          </div>
        </motion.div>
      )}

      {(showBecomeCreator || showBecomeUniversity) && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="space-y-6"
        >
          <h2 className="text-xl font-semibold text-slate-900">
            Compléter votre profil
          </h2>
          <p className="text-slate-600">
            Créez un profil créateur ou université pour publier des formations.
          </p>

          <div className="grid gap-6 sm:grid-cols-2">
            {showBecomeCreator && (
              <Card>
                <CardTitle className="mb-4">Devenir créateur</CardTitle>
                <p className="mb-4 text-sm text-slate-600">
                  Proposez des formations payantes sous votre nom.
                </p>
                <BecomeCreatorForm onSuccess={handleProfileCreated} />
              </Card>
            )}
            {showBecomeUniversity && (
              <Card>
                <CardTitle className="mb-4">Devenir université</CardTitle>
                <p className="mb-4 text-sm text-slate-600">
                  Proposez des formations gratuites pour votre établissement.
                </p>
                <BecomeUniversityForm onSuccess={handleProfileCreated} />
              </Card>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}

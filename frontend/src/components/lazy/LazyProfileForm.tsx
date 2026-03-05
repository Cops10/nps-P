"use client";

import dynamic from "next/dynamic";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

// Lazy loading du formulaire de profil optimisé
const ProfileFormOptimized = dynamic(
  () => import("@/features/profile/components/ProfileFormOptimized").then(mod => ({ default: mod.ProfileFormOptimized })),
  {
    loading: () => <LoadingSpinner text="Chargement du formulaire..." />,
    ssr: false, // Le formulaire a besoin de l'authentification côté client
  }
);

export { ProfileFormOptimized as LazyProfileForm };

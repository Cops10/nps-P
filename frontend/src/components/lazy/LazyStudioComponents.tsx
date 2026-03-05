"use client";

import dynamic from "next/dynamic";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

// Lazy loading des composants du studio (lourds)
const CreatorProfileEditForm = dynamic(
  () => import("@/features/profile/components/CreatorProfileEditForm").then(mod => ({ default: mod.CreatorProfileEditForm })),
  {
    loading: () => <LoadingSpinner text="Chargement de l'éditeur de profil..." />,
    ssr: false,
  }
);

const UniversityProfileEditForm = dynamic(
  () => import("@/features/profile/components/UniversityProfileEditForm").then(mod => ({ default: mod.UniversityProfileEditForm })),
  {
    loading: () => <LoadingSpinner text="Chargement de l'éditeur universitaire..." />,
    ssr: false,
  }
);

const BecomeCreatorForm = dynamic(
  () => import("@/features/profile/components/BecomeCreatorForm").then(mod => ({ default: mod.BecomeCreatorForm })),
  {
    loading: () => <LoadingSpinner text="Chargement du formulaire créateur..." />,
    ssr: false,
  }
);

const BecomeUniversityForm = dynamic(
  () => import("@/features/profile/components/BecomeUniversityForm").then(mod => ({ default: mod.BecomeUniversityForm })),
  {
    loading: () => <LoadingSpinner text="Chargement du formulaire université..." />,
    ssr: false,
  }
);

export {
  CreatorProfileEditForm,
  UniversityProfileEditForm,
  BecomeCreatorForm,
  BecomeUniversityForm,
};

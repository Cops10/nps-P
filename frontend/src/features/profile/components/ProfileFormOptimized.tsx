"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import { getCurrentUser } from "@/lib/api/me";
import { updateUser } from "@/lib/api/users";
import type { UserProfile } from "@/lib/types/user";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/forms/FormField";
import { FormTextArea } from "@/components/forms/FormTextArea";
import { useFormToast } from "@/hooks/use-form-toast";

const schema = z.object({
  firstName: z.string().min(1, "Prénom requis").max(100, "Trop long"),
  lastName: z.string().min(1, "Nom requis").max(100, "Trop long"),
  bio: z.string().max(500, "Max 500 caractères").optional().or(z.literal("")),
  avatarUrl: z.union([
    z.literal(""),
    z.string().url("URL invalide"),
  ]).optional(),
});

export type ProfileFormData = z.infer<typeof schema>;

interface ProfileFormOptimizedProps {
  userId: string;
  onSuccess?: (user: UserProfile) => void;
}

export function ProfileFormOptimized({ userId, onSuccess }: ProfileFormOptimizedProps) {
  const queryClient = useQueryClient();
  
  // Récupération des données utilisateur avec TanStack Query
  const { data: user, isLoading, error } = useQuery({
    queryKey: queryKeys.users.detail(userId),
    queryFn: () => getCurrentUser(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Hook de formulaire avec toast intégré
  const { form, handleSubmit, isSubmitting, isDirty } = useFormToast({
    schema,
    onSubmit: async (data: ProfileFormData) => {
      const updated = await updateUser(userId, {
        firstName: data.firstName,
        lastName: data.lastName,
        bio: data.bio?.trim() || undefined,
        avatarUrl: data.avatarUrl?.trim() || undefined,
      });
      
      // Invalider le cache pour forcer le rafraîchissement
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(userId) });
      
      onSuccess?.(updated);
    },
    successMessage: "Profil mis à jour avec succès",
    errorMessage: "Erreur lors de la mise à jour du profil",
  });

  // Watch pour l'avatar preview
  const avatarUrl = form.watch("avatarUrl");
  const displayAvatarUrl = avatarUrl?.trim() || (user as any)?.avatarUrl;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Erreur lors du chargement du profil</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-4 sm:flex-row sm:items-start"
      >
        <Avatar
          src={displayAvatarUrl}
          firstName={form.watch("firstName") || (user as any)?.firstName || ""}
          lastName={form.watch("lastName") || (user as any)?.lastName || ""}
          size="lg"
        />
        <div className="w-full flex-1">
          <FormField
            id="avatarUrl"
            label="URL de l'avatar"
            placeholder="https://exemple.com/mon-avatar.jpg"
            error={form.formState.errors.avatarUrl}
            {...form.register("avatarUrl")}
            description="Collez une URL d'image. L'upload de fichier sera disponible ultérieurement."
          />
        </div>
      </motion.div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="firstName"
          label="Prénom"
          placeholder="Votre prénom"
          error={form.formState.errors.firstName}
          {...form.register("firstName")}
        />
        <FormField
          id="lastName"
          label="Nom"
          placeholder="Votre nom"
          error={form.formState.errors.lastName}
          {...form.register("lastName")}
        />
      </div>

      <FormTextArea
        id="bio"
        label="Bio"
        placeholder="Présentez-vous en quelques mots..."
        rows={4}
        error={form.formState.errors.bio}
        {...form.register("bio")}
        description="Max 500 caractères"
      />

      <div className="flex items-center gap-4">
        <Button
          type="submit"
          loading={isSubmitting}
          disabled={isSubmitting || !isDirty}
        >
          Enregistrer les modifications
        </Button>
        {isDirty && (
          <span className="text-sm text-slate-500">
            Modifications non enregistrées
          </span>
        )}
      </div>
    </form>
  );
}

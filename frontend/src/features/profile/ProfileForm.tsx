"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import type { UserProfile } from "@/lib/types/user";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Alert } from "@/components/ui/Alert";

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

interface ProfileFormProps {
  user: UserProfile;
  onSuccess?: (user: UserProfile) => void;
  onError?: (message: string) => void;
}

export function ProfileForm({ user, onSuccess, onError }: ProfileFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      bio: user.bio ?? "",
      avatarUrl: user.avatarUrl ?? "",
    },
  });

  const avatarUrl = watch("avatarUrl");
  const displayAvatarUrl = avatarUrl?.trim() || user.avatarUrl;

  async function onSubmit(data: ProfileFormData) {
    setServerError(null);
    setSuccessMessage(null);
    try {
      const { updateUser } = await import("@/lib/api/users");
      const updated = await updateUser(user.id, {
        firstName: data.firstName,
        lastName: data.lastName,
        bio: data.bio?.trim() || undefined,
        avatarUrl: data.avatarUrl?.trim() || undefined,
      });
      reset({
        firstName: updated.firstName ?? "",
        lastName: updated.lastName ?? "",
        bio: updated.bio ?? "",
        avatarUrl: updated.avatarUrl ?? "",
      });
      setSuccessMessage("Profil mis à jour.");
      onSuccess?.(updated);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Erreur lors de la mise à jour";
      setServerError(msg);
      onError?.(msg);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {serverError && <Alert variant="error">{serverError}</Alert>}
      {successMessage && (
        <Alert variant="success">{successMessage}</Alert>
      )}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-4 sm:flex-row sm:items-start"
      >
        <Avatar
          src={displayAvatarUrl}
          firstName={watch("firstName") || user.firstName}
          lastName={watch("lastName") || user.lastName}
          size="lg"
        />
        <div className="w-full flex-1">
          <Input
            label="URL de l'avatar"
            placeholder="https://exemple.com/mon-avatar.jpg"
            error={errors.avatarUrl?.message}
            {...register("avatarUrl")}
          />
          <p className="mt-2 text-xs text-slate-500">
            Collez une URL d&apos;image. L&apos;upload de fichier sera disponible
            ultérieurement.
          </p>
        </div>
      </motion.div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Prénom"
          error={errors.firstName?.message}
          {...register("firstName")}
        />
        <Input
          label="Nom"
          error={errors.lastName?.message}
          {...register("lastName")}
        />
      </div>

      <Textarea
        label="Bio"
        placeholder="Présentez-vous en quelques mots..."
        rows={4}
        error={errors.bio?.message}
        {...register("bio")}
      />

      <div className="flex items-center gap-4">
        <Button
          type="submit"
          loading={isSubmitting}
          disabled={isSubmitting || !isDirty}
        >
          Enregistrer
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

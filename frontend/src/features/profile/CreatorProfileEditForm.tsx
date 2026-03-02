"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { CreatorProfile } from "@/lib/api/me";
import { updateCreatorProfile } from "@/lib/api/me";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

const schema = z.object({
  displayName: z.string().min(2, "Nom requis").max(100, "Max 100 caractères"),
  bio: z.string().max(500).optional().or(z.literal("")),
  websiteUrl: z.union([z.literal(""), z.string().url("URL invalide")]).optional(),
});

type FormData = z.infer<typeof schema>;

interface CreatorProfileEditFormProps {
  profile: CreatorProfile;
  onSuccess?: () => void;
}

export function CreatorProfileEditForm({
  profile,
  onSuccess,
}: CreatorProfileEditFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      displayName: profile.displayName ?? "",
      bio: profile.bio ?? "",
      websiteUrl: profile.websiteUrl ?? "",
    },
  });

  async function onSubmit(data: FormData) {
    setServerError(null);
    setSuccessMsg(null);
    try {
      await updateCreatorProfile({
        displayName: data.displayName,
        bio: data.bio?.trim() || undefined,
        websiteUrl: data.websiteUrl?.trim() || undefined,
      });
      setSuccessMsg("Profil créateur mis à jour.");
      reset(
        {
          displayName: data.displayName,
          bio: data.bio ?? "",
          websiteUrl: data.websiteUrl ?? "",
        },
        { keepDirty: false }
      );
      onSuccess?.();
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Erreur");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <Alert variant="error">{serverError}</Alert>}
      {successMsg && <Alert variant="success">{successMsg}</Alert>}
      <Input
        label="Nom affiché"
        error={errors.displayName?.message}
        {...register("displayName")}
      />
      <Textarea
        label="Bio"
        rows={3}
        placeholder="Présentez-vous en quelques mots..."
        error={errors.bio?.message}
        {...register("bio")}
      />
      <Input
        label="Site web (optionnel)"
        placeholder="https://..."
        error={errors.websiteUrl?.message}
        {...register("websiteUrl")}
      />
      <div className="flex items-center gap-3 pt-2">
        <Button
          type="submit"
          loading={isSubmitting}
          disabled={isSubmitting || !isDirty}
        >
          Enregistrer
        </Button>
        {isDirty && (
          <span className="text-xs text-slate-500">
            Modifications non enregistrées
          </span>
        )}
      </div>
    </form>
  );
}


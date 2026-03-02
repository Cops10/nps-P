"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { UniversityProfile } from "@/lib/api/me";
import { updateUniversityProfile } from "@/lib/api/me";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

const schema = z.object({
  name: z.string().min(2, "Nom requis").max(150, "Max 150 caractères"),
  description: z.string().max(500).optional().or(z.literal("")),
  websiteUrl: z.union([z.literal(""), z.string().url("URL invalide")]).optional(),
  contactEmail: z.union([z.literal(""), z.string().email("Email invalide")]).optional(),
});

type FormData = z.infer<typeof schema>;

interface UniversityProfileEditFormProps {
  profile: UniversityProfile;
  onSuccess?: () => void;
}

export function UniversityProfileEditForm({
  profile,
  onSuccess,
}: UniversityProfileEditFormProps) {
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
      name: profile.name ?? "",
      description: profile.description ?? "",
      websiteUrl: profile.websiteUrl ?? "",
      contactEmail: profile.contactEmail ?? "",
    },
  });

  async function onSubmit(data: FormData) {
    setServerError(null);
    setSuccessMsg(null);
    try {
      await updateUniversityProfile({
        name: data.name,
        description: data.description?.trim() || undefined,
        websiteUrl: data.websiteUrl?.trim() || undefined,
        contactEmail: data.contactEmail?.trim() || undefined,
      });
      setSuccessMsg("Profil université mis à jour.");
      reset(
        {
          name: data.name,
          description: data.description ?? "",
          websiteUrl: data.websiteUrl ?? "",
          contactEmail: data.contactEmail ?? "",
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
        label="Nom de l'université"
        error={errors.name?.message}
        {...register("name")}
      />
      <Textarea
        label="Description"
        rows={3}
        placeholder="Présentation de l'établissement..."
        error={errors.description?.message}
        {...register("description")}
      />
      <Input
        label="Site web (optionnel)"
        placeholder="https://..."
        error={errors.websiteUrl?.message}
        {...register("websiteUrl")}
      />
      <Input
        label="Email de contact (optionnel)"
        type="email"
        placeholder="contact@universite.fr"
        error={errors.contactEmail?.message}
        {...register("contactEmail")}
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


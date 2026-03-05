"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { updateCreatorProfile } from "@/lib/api/me";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/forms/FormField";
import { toast } from "@/hooks/use-toast";
import { useAsyncAction } from "@/hooks/use-async-action";
import type { CreatorProfile } from "@/lib/api/me";

const schema = z.object({
  displayName: z.string().min(2, "Minimum 2 caractères"),
  bio: z.string().optional(),
  avatarUrl: z.string().url("URL invalide").optional().or(z.literal("")),
  bannerUrl: z.string().url("URL invalide").optional().or(z.literal("")),
  websiteUrl: z.string().url("URL invalide").optional().or(z.literal("")),
});

export type CreatorProfileFormData = z.infer<typeof schema>;

interface CreatorProfileEditFormProps {
  initialData?: CreatorProfile;
  onSuccess?: (data: CreatorProfile) => void;
}

export function CreatorProfileEditForm({ initialData, onSuccess }: CreatorProfileEditFormProps) {
  const { execute, isLoading, error } = useAsyncAction<CreatorProfile>({
    onSuccess,
    successMessage: "Profil créateur mis à jour avec succès",
    errorMessage: "Erreur lors de la mise à jour du profil",
    showToast: true,
  });
  
  const form = useForm<CreatorProfileFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      displayName: initialData?.displayName || "",
      bio: initialData?.bio || "",
      avatarUrl: initialData?.avatarUrl || "",
      bannerUrl: initialData?.bannerUrl || "",
      websiteUrl: initialData?.websiteUrl || "",
    },
  });

  const handleSubmit = async (data: CreatorProfileFormData) => {
    const cleanedData = Object.fromEntries(
      Object.entries(data).filter(([_, value]) => value !== "")
    );
    
    await execute(() => updateCreatorProfile(cleanedData));
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <FormField
        id="displayName"
        label="Nom d'affichage"
        placeholder="Votre nom d'affichage"
        error={form.formState.errors.displayName}
        {...form.register("displayName")}
      />

      <FormField
        id="bio"
        label="Biographie"
        placeholder="Parlez-nous de vous..."
        error={form.formState.errors.bio}
        {...form.register("bio")}
      />

      <FormField
        id="avatarUrl"
        label="URL de l'avatar"
        placeholder="https://example.com/avatar.jpg"
        error={form.formState.errors.avatarUrl}
        {...form.register("avatarUrl")}
      />

      <FormField
        id="bannerUrl"
        label="URL de la bannière"
        placeholder="https://example.com/banner.jpg"
        error={form.formState.errors.bannerUrl}
        {...form.register("bannerUrl")}
      />

      <FormField
        id="websiteUrl"
        label="Site web"
        placeholder="https://example.com"
        error={form.formState.errors.websiteUrl}
        {...form.register("websiteUrl")}
      />

      <Button
        type="submit"
        loading={isLoading}
        disabled={isLoading}
        className="w-full"
      >
        Mettre à jour le profil
      </Button>
      
      {error && (
        <p className="text-sm text-red-600 mt-2">{error}</p>
      )}
    </form>
  );
}

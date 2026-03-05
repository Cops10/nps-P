"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { becomeUniversity } from "@/lib/api/me";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/forms/FormField";
import { useAsyncAction } from "@/hooks/use-async-action";
import type { UniversityProfile } from "@/lib/api/me";

const schema = z.object({
  name: z.string().min(2, "Minimum 2 caractères"),
  description: z.string().optional(),
  logoUrl: z.string().url("URL invalide").optional().or(z.literal("")),
  websiteUrl: z.string().url("URL invalide").optional().or(z.literal("")),
  contactEmail: z.string().email("Email invalide").optional().or(z.literal("")),
});

export type BecomeUniversityFormData = z.infer<typeof schema>;

interface BecomeUniversityFormProps {
  onSuccess?: (data: UniversityProfile) => void;
}

export function BecomeUniversityForm({ onSuccess }: BecomeUniversityFormProps) {
  const { execute, isLoading, error } = useAsyncAction<UniversityProfile>({
    onSuccess,
    successMessage: "Profil université créé avec succès",
    errorMessage: "Erreur lors de la création du profil",
    showToast: true,
  });
  
  const form = useForm<BecomeUniversityFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      logoUrl: "",
      websiteUrl: "",
      contactEmail: "",
    },
  });

  const handleSubmit = async (data: BecomeUniversityFormData) => {
    const cleanedData = Object.fromEntries(
      Object.entries(data).filter(([_, value]) => value !== "")
    ) as BecomeUniversityFormData;
    
    await execute(() => becomeUniversity(cleanedData));
    form.reset();
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
      <FormField
        id="name"
        label="Nom de l'université"
        placeholder="Nom de votre université"
        error={form.formState.errors.name}
        {...form.register("name")}
      />

      <FormField
        id="description"
        label="Description"
        placeholder="Décrivez votre université..."
        error={form.formState.errors.description}
        {...form.register("description")}
      />

      <FormField
        id="logoUrl"
        label="URL du logo"
        placeholder="https://example.com/logo.jpg"
        error={form.formState.errors.logoUrl}
        {...form.register("logoUrl")}
      />

      <FormField
        id="websiteUrl"
        label="Site web"
        placeholder="https://example.com"
        error={form.formState.errors.websiteUrl}
        {...form.register("websiteUrl")}
      />

      <FormField
        id="contactEmail"
        label="Email de contact"
        placeholder="contact@universite.fr"
        error={form.formState.errors.contactEmail}
        {...form.register("contactEmail")}
      />

      <Button
        type="submit"
        loading={isLoading}
        disabled={isLoading}
        className="w-full"
      >
        Devenir université
      </Button>
      
      {error && (
        <p className="text-sm text-red-600 mt-2">{error}</p>
      )}
    </form>
  );
}

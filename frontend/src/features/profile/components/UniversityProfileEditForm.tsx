"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { updateUniversityProfile } from "@/lib/api/me";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/forms/FormField";
import { toast } from "@/hooks/use-toast";
import type { UniversityProfile } from "@/lib/api/me";

const schema = z.object({
  name: z.string().min(2, "Minimum 2 caractères"),
  description: z.string().optional(),
  logoUrl: z.string().url("URL invalide").optional().or(z.literal("")),
  websiteUrl: z.string().url("URL invalide").optional().or(z.literal("")),
  contactEmail: z.string().email("Email invalide").optional().or(z.literal("")),
});

export type UniversityProfileFormData = z.infer<typeof schema>;

interface UniversityProfileEditFormProps {
  initialData?: UniversityProfile;
  onSuccess?: (data: UniversityProfile) => void;
}

export function UniversityProfileEditForm({ initialData, onSuccess }: UniversityProfileEditFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  
  const form = useForm<UniversityProfileFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: initialData?.name || "",
      description: initialData?.description || "",
      logoUrl: initialData?.logoUrl || "",
      websiteUrl: initialData?.websiteUrl || "",
      contactEmail: initialData?.contactEmail || "",
    },
  });

  const handleSubmit = async (data: UniversityProfileFormData) => {
    setIsLoading(true);
    try {
      const cleanedData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => value !== "")
      );
      const result = await updateUniversityProfile(cleanedData);
      toast.success("Profil université mis à jour avec succès");
      onSuccess?.(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Erreur lors de la mise à jour du profil";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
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
        Mettre à jour le profil
      </Button>
    </form>
  );
}

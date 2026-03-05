"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { becomeCreator } from "@/lib/api/me";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/forms/FormField";
import { toast } from "@/hooks/use-toast";
import type { CreatorProfile } from "@/lib/api/me";

const schema = z.object({
  displayName: z.string().min(2, "Minimum 2 caractères"),
  bio: z.string().optional(),
  avatarUrl: z.string().url("URL invalide").optional().or(z.literal("")),
  bannerUrl: z.string().url("URL invalide").optional().or(z.literal("")),
  websiteUrl: z.string().url("URL invalide").optional().or(z.literal("")),
});

export type BecomeCreatorFormData = z.infer<typeof schema>;

interface BecomeCreatorFormProps {
  onSuccess?: (data: CreatorProfile) => void;
}

export function BecomeCreatorForm({ onSuccess }: BecomeCreatorFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  
  const form = useForm<BecomeCreatorFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      displayName: "",
      bio: "",
      avatarUrl: "",
      bannerUrl: "",
      websiteUrl: "",
    },
  });

  const handleSubmit = async (data: BecomeCreatorFormData) => {
    setIsLoading(true);
    try {
      const cleanedData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => value !== "")
      ) as BecomeCreatorFormData;
      const result = await becomeCreator(cleanedData);
      toast.success("Profil créateur créé avec succès");
      onSuccess?.(result);
      form.reset();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Erreur lors de la création du profil";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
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
        Devenir créateur
      </Button>
    </form>
  );
}

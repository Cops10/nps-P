"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { becomeCreator } from "@/lib/api/me";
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

interface BecomeCreatorFormProps {
  onSuccess: () => void;
}

export function BecomeCreatorForm({ onSuccess }: BecomeCreatorFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { displayName: "", bio: "", websiteUrl: "" },
  });

  async function onSubmit(data: FormData) {
    setServerError(null);
    try {
      await becomeCreator({
        displayName: data.displayName,
        bio: data.bio?.trim() || undefined,
        websiteUrl: data.websiteUrl?.trim() || undefined,
      });
      onSuccess();
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Erreur");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && <Alert variant="error">{serverError}</Alert>}
      <Input
        label="Nom affiché"
        placeholder="Votre nom ou pseudonyme"
        error={errors.displayName?.message}
        {...register("displayName")}
      />
      <Textarea
        label="Bio (optionnel)"
        placeholder="Présentez-vous en quelques mots..."
        rows={3}
        error={errors.bio?.message}
        {...register("bio")}
      />
      <Input
        label="Site web (optionnel)"
        placeholder="https://..."
        error={errors.websiteUrl?.message}
        {...register("websiteUrl")}
      />
      <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
        Devenir créateur
      </Button>
    </form>
  );
}

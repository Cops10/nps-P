"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { becomeUniversity } from "@/lib/api/me";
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

interface BecomeUniversityFormProps {
  onSuccess: () => void;
}

export function BecomeUniversityForm({ onSuccess }: BecomeUniversityFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "", websiteUrl: "", contactEmail: "" },
  });

  async function onSubmit(data: FormData) {
    setServerError(null);
    try {
      await becomeUniversity({
        name: data.name,
        description: data.description?.trim() || undefined,
        websiteUrl: data.websiteUrl?.trim() || undefined,
        contactEmail: data.contactEmail?.trim() || undefined,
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
        label="Nom de l'université"
        placeholder="Université de..."
        error={errors.name?.message}
        {...register("name")}
      />
      <Textarea
        label="Description (optionnel)"
        placeholder="Présentation de l'établissement..."
        rows={3}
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
      <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
        Devenir université
      </Button>
    </form>
  );
}

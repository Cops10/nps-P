"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { motion } from "framer-motion";
import { createCourse } from "@/lib/api/courses";
import { getDomains } from "@/lib/api/domains";
import type { CourseType } from "@/lib/types/course";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { DomainMultiSelect } from "@/features/domains/DomainMultiSelect";

const schema = z
  .object({
    slug: z
      .string()
      .min(2, "Au moins 2 caractères")
      .max(80, "Max 80 caractères")
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Uniquement minuscules, chiffres et tirets"
      ),
    title: z.string().min(2, "Titre requis").max(200, "Max 200 caractères"),
    description: z.string().max(2000).optional().or(z.literal("")),
    type: z.enum(["PAID_CREATOR", "FREE_UNIVERSITY"]),
    priceCents: z.coerce.number().int().min(0).optional(),
    isPublished: z.boolean().default(false),
  })
  .refine(
    (data) => {
      if (data.type === "PAID_CREATOR") return data.priceCents != null && data.priceCents > 0;
      return true;
    },
    { message: "Le prix est requis pour une formation payante", path: ["priceCents"] }
  );

type FormData = z.infer<typeof schema>;

export default function NewCoursePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);
  const [selectedDomainIds, setSelectedDomainIds] = useState<string[]>([]);

  const { data: domains = [], isLoading: isLoadingDomains } = useQuery({
    queryKey: ["domains"],
    queryFn: getDomains,
  });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "FREE_UNIVERSITY",
      isPublished: false,
    },
  });

  const type = watch("type");
  const isPaid = type === "PAID_CREATOR";

  async function onSubmit(data: FormData) {
    setServerError(null);
    try {
      const payload = {
        slug: data.slug,
        title: data.title,
        description: data.description?.trim() || undefined,
        type: data.type as CourseType,
        isPublished: data.isPublished,
        ...(selectedDomainIds.length > 0
          ? { domainIds: selectedDomainIds }
          : {}),
        ...(isPaid && data.priceCents
          ? { priceCents: data.priceCents, currency: "EUR" as const }
          : {}),
      };
      const course = await createCourse(payload);
      queryClient.invalidateQueries({ queryKey: ["courses", "my"] });
      router.push(`/studio/courses/${course.id}`);
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Erreur lors de la création");
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <Link
          href="/studio"
          className="text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          ← Studio
        </Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <h1 className="text-3xl font-bold text-slate-900">Nouvelle formation</h1>
        <p className="mt-2 text-slate-600">
          Créez une formation gratuite (université) ou payante (créateur).
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardTitle className="mb-6">Informations</CardTitle>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {serverError && <Alert variant="error">{serverError}</Alert>}
            <Input
              label="Slug (URL)"
              placeholder="ma-formation"
              error={errors.slug?.message}
              {...register("slug")}
            />
            <Input
              label="Titre"
              placeholder="Titre de la formation"
              error={errors.title?.message}
              {...register("title")}
            />
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Type
              </label>
              <div className="flex gap-4">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    value="FREE_UNIVERSITY"
                    {...register("type")}
                    className="text-brand-600"
                  />
                  <span>Gratuit (université)</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="radio"
                    value="PAID_CREATOR"
                    {...register("type")}
                    className="text-brand-600"
                  />
                  <span>Payant (créateur)</span>
                </label>
              </div>
            </div>
            {isPaid && (
              <Input
                label="Prix (centimes)"
                type="number"
                placeholder="9900 = 99,00 €"
                error={errors.priceCents?.message}
                {...register("priceCents")}
              />
            )}
            <DomainMultiSelect
              domains={domains}
              value={selectedDomainIds}
              onChange={setSelectedDomainIds}
              isLoading={isLoadingDomains}
              helperText="Sélectionnez les domaines associés à cette formation."
            />
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description (optionnel)
              </label>
              <textarea
                {...register("description")}
                rows={4}
                placeholder="Décrivez la formation..."
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 placeholder-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
              {errors.description && (
                <p className="mt-2 text-sm text-red-600">
                  {errors.description.message}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isPublished"
                {...register("isPublished")}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <label htmlFor="isPublished" className="text-sm text-slate-700">
                Publier immédiatement (visible dans le catalogue)
              </label>
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
                Créer la formation
              </Button>
              <Link href="/studio">
                <Button type="button" variant="outline">
                  Annuler
                </Button>
              </Link>
            </div>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}

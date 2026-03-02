"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { motion } from "framer-motion";
import { createResource } from "@/lib/api/resources";
import { getDomains } from "@/lib/api/domains";
import type { ResourceType } from "@/lib/types/course";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { DomainMultiSelect } from "@/features/domains/DomainMultiSelect";

const schema = z.object({
  title: z.string().min(2, "Titre requis").max(200, "Max 200 caractères"),
  description: z.string().max(1000).optional().or(z.literal("")),
  type: z.enum(["VIDEO", "PDF", "QUIZ"]),
  url: z.string().min(3, "URL ou clé requise"),
  durationSeconds: z.coerce.number().int().min(0).optional(),
});

type FormData = z.infer<typeof schema>;

export default function NewResourcePage() {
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
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: "VIDEO" },
  });

  async function onSubmit(data: FormData) {
    setServerError(null);
    try {
      await createResource({
        title: data.title,
        description: data.description?.trim() || undefined,
        type: data.type as ResourceType,
        url: data.url,
        durationSeconds: data.durationSeconds,
        ...(selectedDomainIds.length > 0
          ? { domainIds: selectedDomainIds }
          : {}),
      });
      queryClient.invalidateQueries({ queryKey: ["resources", "my"] });
      router.push("/studio/resources");
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Erreur");
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <Link
        href="/studio/resources"
        className="inline-block text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        ← Ressources
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-slate-900">
          Nouvelle ressource
        </h1>
        <p className="mt-2 text-slate-600">
          Vidéo, PDF ou quiz — collez l&apos;URL du contenu.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <Card>
          <CardTitle className="mb-6">Informations</CardTitle>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {serverError && <Alert variant="error">{serverError}</Alert>}
            <Input
              label="Titre"
              placeholder="Introduction au module"
              error={errors.title?.message}
              {...register("title")}
            />
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Type
              </label>
              <select
                {...register("type")}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                <option value="VIDEO">Vidéo</option>
                <option value="PDF">PDF</option>
                <option value="QUIZ">Quiz</option>
              </select>
            </div>
            <Input
              label="URL"
              placeholder="https://..."
              error={errors.url?.message}
              {...register("url")}
            />
            <Input
              label="Durée (secondes, optionnel)"
              type="number"
              placeholder="300"
              error={errors.durationSeconds?.message}
              {...register("durationSeconds")}
            />
            <DomainMultiSelect
              domains={domains}
              value={selectedDomainIds}
              onChange={setSelectedDomainIds}
              isLoading={isLoadingDomains}
              helperText="Optionnel : associez cette ressource à un ou plusieurs domaines."
            />
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description (optionnel)
              </label>
              <textarea
                {...register("description")}
                rows={3}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="submit" loading={isSubmitting} disabled={isSubmitting}>
                Créer
              </Button>
              <Link href="/studio/resources">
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

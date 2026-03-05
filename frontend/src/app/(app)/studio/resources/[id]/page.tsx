"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { getToken } from "@/lib/auth/token";
import { getCurrentUser } from "@/lib/auth/api";
import {
  deleteResource,
  getResource,
  updateResource,
} from "@/lib/api/resources";
import { getDomains } from "@/lib/api/domains";
import type { AuthUser, Role } from "@/lib/types/user";
import type { ResourceType } from "@/lib/types/course";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import { DomainMultiSelect } from "@/features/domains/DomainMultiSelect";

const CAN_ACCESS: Role[] = ["CREATOR", "UNIVERSITY", "ADMIN"];

const schema = z.object({
  title: z.string().min(2, "Titre requis").max(200, "Max 200 caractères"),
  description: z.string().max(1000).optional().or(z.literal("")),
  type: z.enum(["VIDEO", "PDF", "QUIZ"]),
  url: z.string().min(3, "URL ou clé requise"),
  durationSeconds: z.coerce.number().int().min(0).optional(),
});

type FormData = z.infer<typeof schema>;

export default function EditResourcePage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [selectedDomainIds, setSelectedDomainIds] = useState<string[]>([]);
  const id = params.id;

  useEffect(() => {
    if (!getToken()) {
      router.replace("/?auth=login");
      return;
    }
    getCurrentUser().then((u) => {
      if (!u || !CAN_ACCESS.includes(u.role)) router.replace("/studio");
      else setUser(u);
    });
  }, [router]);

  const {
    data: resource,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["resource", id],
    queryFn: () => getResource(id),
    enabled: !!user && !!id,
  });

  const {
    data: domains = [],
    isLoading: isLoadingDomains,
  } = useQuery({
    queryKey: ["domains"],
    queryFn: getDomains,
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (resource) {
      reset({
        title: resource.title,
        description: resource.description ?? "",
        type: resource.type as ResourceType,
        url: resource.url,
        durationSeconds: resource.durationSeconds ?? undefined,
      });
      setSelectedDomainIds(resource.domains?.map((d) => d.id) ?? []);
    }
  }, [resource, reset]);

  async function onSubmit(data: FormData) {
    if (!resource) return;
    setServerError(null);
    setSuccessMsg(null);
    try {
      await updateResource(id, {
        title: data.title,
        description: data.description?.trim() || undefined,
        type: data.type as ResourceType,
        url: data.url,
        durationSeconds: data.durationSeconds,
        domainIds: selectedDomainIds,
      });
      await queryClient.invalidateQueries({ queryKey: ["resources", "my"] });
      await queryClient.invalidateQueries({ queryKey: ["resource", id] });
      setSuccessMsg("Ressource mise à jour.");
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Erreur");
    }
  }

  async function onDelete() {
    if (!confirm("Supprimer définitivement cette ressource ?")) return;
    setServerError(null);
    try {
      await deleteResource(id);
      await queryClient.invalidateQueries({ queryKey: ["resources", "my"] });
      router.push("/studio/resources");
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Erreur");
    }
  }

  if (!user || isLoading || !resource) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center">
        <Spinner className="h-8 w-8 text-brand-500" />
        <p className="mt-4 text-sm text-slate-500">Chargement…</p>
      </div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-4"
      >
        <Alert variant="error">
          {error instanceof Error ? error.message : "Ressource introuvable"}
        </Alert>
        <Link href="/studio/resources">
          <Button variant="outline">Retour aux ressources</Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <Link
          href="/studio/resources"
          className="text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          ← Ressources
        </Link>
        <button
          type="button"
          onClick={onDelete}
          className="ml-auto text-sm font-medium text-red-600 hover:text-red-700"
        >
          Supprimer
        </button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <h1 className="text-3xl font-bold text-slate-900">
          Éditer la ressource
        </h1>
        <p className="mt-2 text-slate-600">
          {resource.title} • {resource.type === "VIDEO"
            ? "Vidéo"
            : resource.type === "PDF"
            ? "PDF"
            : "Quiz"}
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
            {successMsg && <Alert variant="success">{successMsg}</Alert>}
            <Input
              label="Titre"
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
              error={errors.url?.message}
              {...register("url")}
            />
            <Input
              label="Durée (secondes, optionnel)"
              type="number"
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
                Enregistrer
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/studio/resources")}
              >
                Annuler
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}


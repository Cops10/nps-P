"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { getToken } from "@/lib/auth/token";
import { getCurrentUser } from "@/lib/auth/api";
import {
  getMyCourse,
  updateCourse,
  deleteCourse,
} from "@/lib/api/courses";
import { getDomains } from "@/lib/api/domains";
import type { AuthUser } from "@/lib/types/user";
import type { Role } from "@/lib/types/user";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import { DomainMultiSelect } from "@/features/domains/DomainMultiSelect";

const CAN_ACCESS: Role[] = ["CREATOR", "UNIVERSITY", "ADMIN"];

const schema = z.object({
  title: z.string().min(2, "Titre requis").max(200, "Max 200 caractères"),
  description: z.string().max(2000).optional().or(z.literal("")),
  priceCents: z.coerce.number().int().min(0).optional(),
  isPublished: z.boolean(),
});

type FormData = z.infer<typeof schema>;

export default function EditCoursePage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const id = params.id;
  const [selectedDomainIds, setSelectedDomainIds] = useState<string[]>([]);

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
    data: course,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["course", "my", id],
    queryFn: () => getMyCourse(id),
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
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    context: { type: course?.type },
    values: course
      ? {
          title: course.title,
          description: course.description ?? "",
          priceCents: course.priceCents ?? undefined,
          isPublished: course.isPublished,
        }
      : undefined,
  });

  const type = course?.type;
  const isPaid = type === "PAID_CREATOR";

  useEffect(() => {
    if (course) {
      setSelectedDomainIds(course.domains?.map((d) => d.id) ?? []);
    }
  }, [course]);

  async function onSave(data: FormData) {
    setServerError(null);
    setSuccessMsg(null);
    try {
      await updateCourse(id, {
        title: data.title,
        description: data.description?.trim() || undefined,
        isPublished: data.isPublished,
        domainIds: selectedDomainIds,
        ...(isPaid && data.priceCents
          ? { priceCents: data.priceCents, currency: "EUR" as const }
          : {}),
      });
      setSuccessMsg("Formation mise à jour.");
      queryClient.invalidateQueries({ queryKey: ["course", "my", id] });
      queryClient.invalidateQueries({ queryKey: ["courses", "my"] });
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Erreur");
    }
  }

  async function onDelete() {
    if (!confirm("Supprimer définitivement cette formation ?")) return;
    setServerError(null);
    try {
      await deleteCourse(id);
      queryClient.invalidateQueries({ queryKey: ["courses", "my"] });
      router.push("/studio");
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Erreur");
    }
  }

  if (!user || isLoading || !course) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center">
        <Spinner className="h-8 w-8 text-brand-500" />
        <p className="mt-4 text-sm text-slate-500">Chargement…</p>
      </div>
    );
  }

  if (error) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
        <Alert variant="error">
          {error instanceof Error ? error.message : "Formation introuvable"}
        </Alert>
        <Link href="/studio">
          <Button variant="outline">Retour au Studio</Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <Link
          href="/studio"
          className="text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          ← Studio
        </Link>
        <div className="flex gap-2">
          <Link href={`/studio/courses/${id}/curriculum`}>
            <Button variant="outline" size="sm">
              Parcours / Ressources
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            className="text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            Supprimer
          </Button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <h1 className="text-3xl font-bold text-slate-900">Éditer la formation</h1>
        <p className="mt-2 text-slate-600">
          {course.slug} • {isPaid ? "Payant" : "Gratuit"}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardTitle className="mb-6">Informations</CardTitle>
          <form onSubmit={handleSubmit(onSave)} className="space-y-5">
            {serverError && <Alert variant="error">{serverError}</Alert>}
            {successMsg && <Alert variant="success">{successMsg}</Alert>}
            <div>
              <p className="mb-2 text-sm text-slate-500">Slug (non modifiable)</p>
              <p className="font-mono text-slate-700">{course.slug}</p>
            </div>
            <Input
              label="Titre"
              error={errors.title?.message}
              {...register("title")}
            />
            {isPaid && (
              <Input
                label="Prix (centimes)"
                type="number"
                error={errors.priceCents?.message}
                {...register("priceCents")}
              />
            )}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                {...register("description")}
                rows={4}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <DomainMultiSelect
              domains={domains}
              value={selectedDomainIds}
              onChange={setSelectedDomainIds}
              isLoading={isLoadingDomains}
              helperText="Aidez les apprenants à retrouver plus facilement cette formation."
            />
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isPublished"
                {...register("isPublished")}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <label htmlFor="isPublished" className="text-sm text-slate-700">
                Publié (visible dans le catalogue)
              </label>
            </div>
            <Button
              type="submit"
              loading={isSubmitting}
              disabled={isSubmitting || !isDirty}
            >
              Enregistrer
            </Button>
          </form>
        </Card>
      </motion.div>

      {course.items && course.items.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
        >
          <h3 className="font-semibold text-slate-900">Programme actuel</h3>
          <p className="mt-1 text-sm text-slate-600">
            {course.items.length} ressource(s) •{" "}
            <Link
              href={`/studio/courses/${id}/curriculum`}
              className="font-medium text-brand-600 hover:underline"
            >
              Gérer le parcours
            </Link>
          </p>
        </motion.div>
      )}
    </div>
  );
}

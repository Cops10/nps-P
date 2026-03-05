"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { getToken } from "@/lib/auth/token";
import { getCurrentUser } from "@/lib/auth/api";
import {
  getMyCourse,
  addCourseResource,
  removeCourseResource,
} from "@/lib/api/courses";
import { getMyResources } from "@/lib/api/resources";
import type { AuthUser } from "@/lib/types/user";
import type { Role } from "@/lib/types/user";
import type { ResourceType } from "@/lib/types/course";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { Alert } from "@/components/ui/Alert";

const CAN_ACCESS: Role[] = ["CREATOR", "UNIVERSITY", "ADMIN"];
const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  VIDEO: "Vidéo",
  PDF: "PDF",
  QUIZ: "Quiz",
};

export default function CurriculumPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [addingResourceId, setAddingResourceId] = useState<string | null>(null);
  const id = params.id;

  useEffect(() => {
      // Redirect unauthenticated users to root with auth query
      // so modal opens
      
    if (!getToken()) {
        router.replace("/?auth=login");
      return;
    }
    getCurrentUser().then((u) => {
      if (!u || !CAN_ACCESS.includes(u.role)) router.replace("/studio");
      else setUser(u);
    });
  }, [router]);

  const { data: course, isLoading } = useQuery({
    queryKey: ["course", "my", id],
    queryFn: () => getMyCourse(id),
    enabled: !!user && !!id,
  });

  const { data: myResources = [] } = useQuery({
    queryKey: ["resources", "my"],
    queryFn: getMyResources,
    enabled: !!user && !!course,
  });

  const items = course?.items ?? [];
  const sortedItems = [...items].sort((a, b) => a.orderIndex - b.orderIndex);
  const idsInCourse = new Set(items.map((i) => i.resourceId));
  const availableResources = myResources.filter((r) => !idsInCourse.has(r.id));

  async function handleAdd(resourceId: string) {
    setError(null);
    setAddingResourceId(resourceId);
    try {
      await addCourseResource(id, resourceId, sortedItems.length);
      queryClient.invalidateQueries({ queryKey: ["course", "my", id] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setAddingResourceId(null);
    }
  }

  async function handleRemove(resourceId: string) {
    if (!confirm("Retirer cette ressource du parcours ?")) return;
    setError(null);
    try {
      await removeCourseResource(id, resourceId);
      queryClient.invalidateQueries({ queryKey: ["course", "my", id] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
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

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between gap-4"
      >
        <Link
          href={`/studio/courses/${id}`}
          className="text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          ← {course.title}
        </Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <h1 className="text-3xl font-bold text-slate-900">Parcours</h1>
        <p className="mt-2 text-slate-600">
          Ordre des ressources dans la formation.
        </p>
      </motion.div>

      {error && (
        <Alert variant="error">{error}</Alert>
      )}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardTitle className="mb-6">Ressources dans le parcours</CardTitle>
          {sortedItems.length === 0 ? (
            <p className="text-slate-500">
              Aucune ressource. Ajoutez-en depuis la liste ci-dessous.
            </p>
          ) : (
            <ul className="space-y-2">
              {sortedItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-sm font-semibold text-brand-700">
                      {item.orderIndex + 1}
                    </span>
                    <div>
                      <p className="font-medium text-slate-900">
                        {item.resource.title}
                      </p>
                      <p className="text-sm text-slate-500">
                        {RESOURCE_TYPE_LABELS[item.resource.type]}
                        {item.resource.durationSeconds != null &&
                          ` • ${Math.floor(item.resource.durationSeconds / 60)} min`}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemove(item.resourceId)}
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    Retirer
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <Card>
          <CardTitle className="mb-4">Ajouter une ressource</CardTitle>
          <p className="mb-4 text-sm text-slate-600">
            Sélectionnez une ressource existante.{" "}
            <Link
              href="/studio/resources/new"
              className="font-medium text-brand-600 hover:underline"
            >
              Créer une ressource
            </Link>
          </p>
          {availableResources.length === 0 ? (
            <p className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-600">
              Aucune ressource disponible.{" "}
              <Link
                href="/studio/resources/new"
                className="font-medium text-brand-600 hover:underline"
              >
                Créer une ressource
              </Link>
            </p>
          ) : (
            <div className="space-y-2">
              {availableResources.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3"
                >
                  <div>
                    <p className="font-medium text-slate-900">{r.title}</p>
                    <p className="text-sm text-slate-500">
                      {RESOURCE_TYPE_LABELS[r.type]} • {r.url.slice(0, 50)}…
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleAdd(r.id)}
                    disabled={addingResourceId === r.id}
                    loading={addingResourceId === r.id}
                  >
                    Ajouter
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}

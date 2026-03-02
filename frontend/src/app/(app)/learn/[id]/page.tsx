"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { getEnrollment } from "@/lib/api/enrollments";
import type { ResourceType } from "@/lib/types/course";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Spinner } from "@/components/ui/Spinner";
import { Button } from "@/components/ui/Button";

const RESOURCE_ICONS: Record<ResourceType, string> = {
  VIDEO: "🎬",
  PDF: "📄",
  QUIZ: "❓",
};

const RESOURCE_LABELS: Record<ResourceType, string> = {
  VIDEO: "Vidéo",
  PDF: "Document",
  QUIZ: "Quiz",
};

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m} min ${s} s` : `${m} min`;
}

export default function LearnPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const id = params.id;

  const { data: enrollment, isLoading, error } = useQuery({
    queryKey: ["enrollment", id],
    queryFn: () => getEnrollment(id),
    enabled: !!id,
  });

  if (isLoading || !enrollment) {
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
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-red-800">
          <p className="font-medium">
            {error instanceof Error ? error.message : "Parcours introuvable"}
          </p>
        </div>
        <Button variant="outline" onClick={() => router.back()}>
          Retour
        </Button>
      </motion.div>
    );
  }

  const { course, progressPercent } = enrollment;
  const items = course?.items ?? [];
  const sortedItems = [...items].sort(
    (a, b) => a.orderIndex - b.orderIndex
  );

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between gap-4"
      >
        <Link
          href="/my-courses"
          className="text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          ← Mes parcours
        </Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8"
      >
        <h1 className="text-2xl font-bold text-slate-900">{course.title}</h1>
        {course.description && (
          <p className="mt-2 text-slate-600">{course.description}</p>
        )}
        <div className="mt-6">
          <ProgressBar value={progressPercent} showLabel />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Programme</h2>
        <ul className="space-y-2">
          {sortedItems.map((item) => (
            <li key={item.id}>
              <Link
                href={`/learn/${id}/resources/${item.id}`}
                className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 py-4 shadow-card transition-all hover:border-brand-300 hover:shadow-card-hover"
              >
                <span className="text-2xl">
                  {RESOURCE_ICONS[item.resource.type]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-900">
                    {item.resource.title}
                  </p>
                  <p className="text-sm text-slate-500">
                    {RESOURCE_LABELS[item.resource.type]}
                    {item.resource.durationSeconds != null &&
                      ` • ${formatDuration(item.resource.durationSeconds)}`}
                    {item.isOptional && " • Optionnel"}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-sm font-medium ${
                    item.isCompleted
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {item.isCompleted ? "✓ Complété" : "À faire"}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {sortedItems.length === 0 && (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-slate-600">
            Aucune ressource dans ce parcours pour le moment.
          </p>
        )}
      </motion.div>
    </div>
  );
}

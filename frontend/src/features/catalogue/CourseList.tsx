"use client";

import type { CourseListItem } from "@/lib/types/course";
import { CourseCard } from "./CourseCard";
import { Spinner } from "@/components/ui/Spinner";

interface CourseListProps {
  courses: CourseListItem[];
  isLoading?: boolean;
  error?: Error | null;
  /** Chemin de base pour les liens des cartes (défaut: /catalogue) */
  baseHref?: string;
}

export function CourseList({ courses, isLoading, error, baseHref = "/catalogue" }: CourseListProps) {
  if (isLoading) {
    return (
      <div className="flex min-h-[200px] flex-col items-center justify-center py-16">
        <Spinner className="h-10 w-10 text-brand-500" />
        <p className="mt-4 text-sm text-slate-500">Chargement du catalogue…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-center">
        <p className="font-medium text-red-800">
          {error instanceof Error ? error.message : "Erreur de chargement"}
        </p>
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
        <p className="text-slate-600">
          Aucune formation publiée pour le moment.
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Revenez plus tard pour découvrir les formations disponibles.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course, i) => (
        <CourseCard key={course.id} course={course} index={i} baseHref={baseHref} />
      ))}
    </div>
  );
}

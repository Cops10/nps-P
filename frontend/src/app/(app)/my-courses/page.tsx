"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { motion } from "framer-motion";
import { getMyEnrollments } from "@/lib/api/enrollments";
import { EnrollmentCard } from "@/features/my-courses/EnrollmentCard";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

export default function MyCoursesPage() {
  const { data: enrollments = [], isLoading, error } = useQuery({
    queryKey: ["enrollments"],
    queryFn: getMyEnrollments,
  });

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-3xl font-bold text-slate-900">Mes parcours</h1>
        <p className="mt-2 text-slate-600">
          Reprenez où vous en étiez et suivez votre progression.
        </p>
      </motion.div>

      {isLoading ? (
        <div className="flex min-h-[200px] flex-col items-center justify-center">
          <Spinner className="h-8 w-8 text-brand-500" />
          <p className="mt-4 text-sm text-slate-500">Chargement…</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-center">
          <p className="font-medium text-red-800">
            {error instanceof Error ? error.message : "Erreur de chargement"}
          </p>
        </div>
      ) : enrollments.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl border border-slate-200 bg-white p-12 text-center"
        >
          <p className="text-slate-600">
            Vous n&apos;êtes inscrit à aucune formation.
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Parcourez le catalogue pour découvrir des formations gratuites.
          </p>
          <Link href="/catalogue" className="mt-6 inline-block">
            <Button>Voir le catalogue</Button>
          </Link>
        </motion.div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((enrollment, i) => (
            <EnrollmentCard key={enrollment.id} enrollment={enrollment} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

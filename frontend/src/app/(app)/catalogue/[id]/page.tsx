"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { getCourse } from "@/lib/api/courses";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { EnrollButton } from "@/features/catalogue/EnrollButton";
import type { ResourceType } from "@/lib/types/course";

const resourceTypeLabels: Record<ResourceType, string> = {
  VIDEO: "Vidéo",
  PDF: "Document PDF",
  QUIZ: "Quiz",
};

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m} min ${s} s` : `${m} min`;
}

export default function CourseDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const id = params.id;

  const { data: course, isLoading, error } = useQuery({
    queryKey: ["course", id],
    queryFn: () => getCourse(id),
    enabled: !!id,
  });

  if (isLoading || !course) {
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
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-red-800">
          <p className="font-medium">
            {error instanceof Error ? error.message : "Formation introuvable"}
          </p>
        </div>
        <Button variant="outline" onClick={() => router.back()}>
          Retour
        </Button>
      </motion.div>
    );
  }

  const isPaid = course.type === "PAID_CREATOR";
  const priceLabel =
    isPaid && course.priceCents != null
      ? new Intl.NumberFormat("fr-FR", {
          style: "currency",
          currency: course.currency ?? "EUR",
        }).format(course.priceCents / 100)
      : "Gratuit";

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between gap-4"
      >
        <Link
          href="/catalogue"
          className="text-sm font-semibold text-slate-600 transition-colors hover:text-slate-900"
        >
          ← Catalogue
        </Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card"
      >
        <div className="bg-gradient-to-br from-brand-100 via-brand-50 to-white px-8 py-10 sm:px-12 sm:py-14">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`rounded-full px-3 py-1 text-sm font-semibold ${
                isPaid ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {isPaid ? "Payant" : "Gratuit"}
            </span>
            <span className="text-lg font-semibold text-brand-600">
              {priceLabel}
            </span>
            {course.domains?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {course.domains.map((d) => (
                  <span
                    key={d.id}
                    className="rounded-lg bg-white/80 px-2.5 py-1 text-sm text-slate-600"
                  >
                    {d.name}
                  </span>
                ))}
              </div>
            )}
          </div>
          <h1 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">
            {course.title}
          </h1>
          {course.description && (
            <p className="mt-4 max-w-2xl text-slate-600 leading-relaxed">
              {course.description}
            </p>
          )}
          <div className="mt-6">
            {isPaid ? (
              <div className="space-y-2">
                <Button disabled>Achat en ligne bientôt disponible</Button>
                <p className="text-sm text-slate-600">
                  Cette formation est payante. Le paiement et l&apos;inscription en ligne
                  seront disponibles dans une prochaine version.
                </p>
              </div>
            ) : (
              <EnrollButton courseId={course.id} />
            )}
          </div>
        </div>

        {course.items && course.items.length > 0 && (
          <div className="border-t border-slate-200 px-8 py-8 sm:px-12">
            <h2 className="text-lg font-semibold text-slate-900">Programme</h2>
            <ul className="mt-4 space-y-3">
              {course.items
                .sort((a, b) => a.orderIndex - b.orderIndex)
                .map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-sm font-semibold text-brand-700">
                      {item.orderIndex + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-slate-900">
                        {item.resource.title}
                      </p>
                      <p className="text-sm text-slate-500">
                        {resourceTypeLabels[item.resource.type]}
                        {item.resource.durationSeconds != null &&
                          ` • ${formatDuration(item.resource.durationSeconds)}`}
                        {item.isOptional && " • Optionnel"}
                      </p>
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        )}

        {(!course.items || course.items.length === 0) && (
          <div className="border-t border-slate-200 px-8 py-8 sm:px-12">
            <p className="text-slate-500">
              Le programme de cette formation sera bientôt disponible.
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}

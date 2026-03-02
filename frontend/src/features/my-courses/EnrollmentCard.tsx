"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { EnrollmentListItem } from "@/lib/types/enrollment";
import { ProgressBar } from "@/components/ui/ProgressBar";

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

interface EnrollmentCardProps {
  enrollment: EnrollmentListItem;
  index?: number;
}

export function EnrollmentCard({ enrollment, index = 0 }: EnrollmentCardProps) {
  const { course, progressPercent, enrolledAt } = enrollment;
  const isComplete = progressPercent >= 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Link href={`/learn/${enrollment.id}`}>
        <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
          <div className="flex flex-1 flex-col p-5">
            <div className="mb-3 flex items-center justify-between">
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                  isComplete
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-brand-100 text-brand-700"
                }`}
              >
                {isComplete ? "Terminé" : "En cours"}
              </span>
              <span className="text-xs text-slate-500">
                Inscrit le {formatDate(enrolledAt)}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 transition-colors group-hover:text-brand-600">
              {course.title}
            </h3>
            <div className="mt-4">
              <ProgressBar value={progressPercent} showLabel />
            </div>
            <p className="mt-3 text-sm font-medium text-brand-600">
              {isComplete ? "Voir le parcours" : "Continuer →"}
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

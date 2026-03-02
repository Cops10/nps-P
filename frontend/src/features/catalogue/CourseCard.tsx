"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { CourseListItem } from "@/lib/types/course";

function formatPrice(cents: number, currency = "EUR"): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

interface CourseCardProps {
  course: CourseListItem;
  index?: number;
  /** Chemin de base pour le lien (défaut: /catalogue) */
  baseHref?: string;
}

export function CourseCard({ course, index = 0, baseHref = "/catalogue" }: CourseCardProps) {
  const isPaid = course.type === "PAID_CREATOR";
  const priceLabel =
    isPaid && course.priceCents != null
      ? formatPrice(course.priceCents, course.currency ?? "EUR")
      : "Gratuit";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Link href={`${baseHref}/${course.id}`}>
        <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
          <div className="aspect-video flex items-center justify-center bg-gradient-to-br from-brand-100 to-brand-50">
            <span className="text-4xl font-bold text-brand-300/60 transition-colors group-hover:text-brand-400/80">
              {course.title.charAt(0)}
            </span>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <div className="mb-2 flex items-center gap-2">
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                  isPaid ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {isPaid ? "Payant" : "Gratuit"}
              </span>
              <span className="text-sm font-medium text-brand-600">
                {priceLabel}
              </span>
            </div>
            <h3 className="line-clamp-2 text-lg font-semibold text-slate-900 transition-colors group-hover:text-brand-600">
              {course.title}
            </h3>
            {course.description && (
              <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                {course.description}
              </p>
            )}
            {course.domains?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {course.domains.slice(0, 3).map((d) => (
                  <span
                    key={d.id}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                  >
                    {d.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

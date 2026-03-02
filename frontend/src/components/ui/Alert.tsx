"use client";

import { motion } from "framer-motion";

type AlertVariant = "error" | "success" | "info";

const variants: Record<AlertVariant, string> = {
  error:
    "border-red-200 bg-red-50 text-red-800",
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-800",
  info:
    "border-slate-200 bg-slate-50 text-slate-800",
};

export function Alert({
  children,
  variant = "error",
  className = "",
}: {
  children: React.ReactNode;
  variant?: AlertVariant;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={`rounded-xl border px-4 py-3 text-sm font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </motion.div>
  );
}

"use client";

import { motion } from "framer-motion";
import type { Domain } from "@/lib/types/course";

interface DomainFilterBarProps {
  domains: Domain[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  isLoading?: boolean;
}

export function DomainFilterBar({
  domains,
  selectedIds,
  onChange,
  isLoading,
}: DomainFilterBarProps) {
  function toggleDomain(id: string) {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((d) => d !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  }

  if (isLoading && domains.length === 0) {
    return (
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-8 w-20 animate-pulse rounded-full bg-slate-100"
          />
        ))}
      </div>
    );
  }

  if (domains.length === 0) return null;

  const hasSelection = selectedIds.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 shadow-sm backdrop-blur"
    >
      <span className="mr-1 text-sm font-medium text-slate-700">
        Domaines
      </span>
      <div className="flex flex-wrap gap-2">
        {domains.map((domain) => {
          const active = selectedIds.includes(domain.id);
          return (
            <button
              key={domain.id}
              type="button"
              onClick={() => toggleDomain(domain.id)}
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                active
                  ? "border-emerald-500 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-sm"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50"
              }`}
            >
              {domain.name}
            </button>
          );
        })}
      </div>
      {hasSelection && (
        <button
          type="button"
          onClick={() => onChange([])}
          className="ml-auto text-xs font-medium text-slate-500 hover:text-slate-700"
        >
          Réinitialiser
        </button>
      )}
    </motion.div>
  );
}


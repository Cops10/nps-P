"use client";

import type { Domain } from "@/lib/types/course";

interface DomainMultiSelectProps {
  domains: Domain[];
  value: string[];
  onChange: (value: string[]) => void;
  label?: string;
  helperText?: string;
  error?: string;
  isLoading?: boolean;
}

export function DomainMultiSelect({
  domains,
  value,
  onChange,
  label = "Domaines",
  helperText,
  error,
  isLoading,
}: DomainMultiSelectProps) {
  function toggle(id: string) {
    if (value.includes(id)) {
      onChange(value.filter((d) => d !== id));
    } else {
      onChange([...value, id]);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <label className="text-sm font-medium text-slate-700">{label}</label>
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-xs font-medium text-slate-500 hover:text-slate-700"
          >
            Réinitialiser
          </button>
        )}
      </div>
      {helperText && (
        <p className="text-xs text-slate-500">{helperText}</p>
      )}
      {isLoading && domains.length === 0 ? (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-8 w-24 animate-pulse rounded-full bg-slate-100"
            />
          ))}
        </div>
      ) : domains.length === 0 ? (
        <p className="text-xs text-slate-400">
          Aucun domaine configuré pour le moment.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {domains.map((domain) => {
            const active = value.includes(domain.id);
            return (
              <button
                key={domain.id}
                type="button"
                onClick={() => toggle(domain.id)}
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
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}


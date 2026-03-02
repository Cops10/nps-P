"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

interface QuizViewerProps {
  url: string;
  onComplete: (score?: number) => void;
  isCompleted: boolean;
}

export function QuizViewer({
  url,
  onComplete,
  isCompleted,
}: QuizViewerProps) {
  const [score, setScore] = useState<number | null>(null);
  const [manualComplete, setManualComplete] = useState(false);

  function handleComplete() {
    setManualComplete(true);
    onComplete(score ?? undefined);
  }

  return (
    <div className="p-6">
      <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm text-slate-600">
          Ce quiz peut être hébergé sur une plateforme externe. Consultez le lien
          ci-dessous, puis marquez-le comme complété avec votre score.
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block font-medium text-brand-600 hover:underline"
        >
          Ouvrir le quiz →
        </a>
      </div>

      {isCompleted || manualComplete ? (
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800">
          ✓ Complété
        </span>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Votre score (optionnel)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              placeholder="Ex: 85"
              value={score ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                setScore(v ? parseInt(v, 10) : null);
              }}
              className="w-24 rounded-lg border border-slate-200 px-3 py-2 text-slate-900"
            />
          </div>
          <Button onClick={handleComplete}>Marquer comme complété</Button>
        </div>
      )}
    </div>
  );
}

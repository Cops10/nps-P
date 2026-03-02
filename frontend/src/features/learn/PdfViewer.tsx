"use client";

import { Button } from "@/components/ui/Button";

interface PdfViewerProps {
  url: string;
  onComplete: () => void;
  isCompleted: boolean;
}

export function PdfViewer({
  url,
  onComplete,
  isCompleted,
}: PdfViewerProps) {
  const embedUrl = url.startsWith("http")
    ? url
    : `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;

  return (
    <div>
      <div className="aspect-[4/3] min-h-[400px]">
        <iframe
          src={embedUrl}
          title="Document PDF"
          className="h-full w-full border-0"
          sandbox="allow-scripts allow-same-origin"
        />
      </div>
      <div className="border-t border-slate-200 p-4">
        {isCompleted ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800">
            ✓ Marqué comme lu
          </span>
        ) : (
          <Button onClick={onComplete}>Marquer comme lu</Button>
        )}
      </div>
    </div>
  );
}

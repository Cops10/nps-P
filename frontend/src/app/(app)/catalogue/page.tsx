import { Suspense } from "react";
import { CataloguePageClient } from "./CataloguePageClient";

export default function CataloguePage() {
  return (
    <Suspense fallback={<CataloguePageSkeleton />}>
      <CataloguePageClient />
    </Suspense>
  );
}

function CataloguePageSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="h-8 bg-slate-200 rounded w-32 animate-pulse"></div>
        <div className="h-4 bg-slate-200 rounded w-64 animate-pulse"></div>
      </div>
      
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-8 bg-slate-200 rounded w-20 animate-pulse"></div>
        ))}
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <div className="h-32 bg-slate-200 rounded animate-pulse"></div>
            <div className="space-y-2">
              <div className="h-4 bg-slate-200 rounded w-3/4 animate-pulse"></div>
              <div className="h-3 bg-slate-200 rounded w-full animate-pulse"></div>
              <div className="h-3 bg-slate-200 rounded w-2/3 animate-pulse"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


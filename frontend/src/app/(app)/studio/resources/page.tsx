"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { getToken } from "@/lib/auth/token";
import { getCurrentUser } from "@/lib/auth/api";
import { deleteResource, getMyResources } from "@/lib/api/resources";
import type { AuthUser } from "@/lib/types/user";
import type { Role } from "@/lib/types/user";
import type { ResourceType } from "@/lib/types/course";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

const CAN_ACCESS: Role[] = ["CREATOR", "UNIVERSITY", "ADMIN"];
const TYPE_LABELS: Record<ResourceType, string> = {
  VIDEO: "Vidéo",
  PDF: "PDF",
  QUIZ: "Quiz",
};

export default function StudioResourcesPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/?auth=login");
      return;
    }
    getCurrentUser().then((u) => {
      if (!u || !CAN_ACCESS.includes(u.role)) router.replace("/studio");
      else setUser(u);
    });
  }, [router]);

  const { data: resources = [], isLoading } = useQuery({
    queryKey: ["resources", "my"],
    queryFn: getMyResources,
    enabled: !!user,
  });

  if (!user) return null;

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Ressources</h1>
          <p className="mt-2 text-slate-600">
            Vidéos, PDF, quiz — à ajouter à vos formations.
          </p>
        </div>
        <Link href="/studio/resources/new">
          <Button>Nouvelle ressource</Button>
        </Link>
      </motion.div>

      {isLoading ? (
        <div className="flex min-h-[200px] flex-col items-center justify-center">
          <Spinner className="h-8 w-8 text-brand-500" />
        </div>
      ) : resources.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl border border-slate-200 bg-white p-12 text-center"
        >
          <p className="text-slate-600">Aucune ressource.</p>
          <p className="mt-2 text-sm text-slate-500">
            Créez des vidéos, PDF ou quiz pour les intégrer à vos formations.
          </p>
          <Link href="/studio/resources/new" className="mt-4 inline-block">
            <Button>Créer une ressource</Button>
          </Link>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          {resources.map((r) => (
            <div
              key={r.id}
              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-card sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <p className="font-semibold text-slate-900">{r.title}</p>
                <p className="text-sm text-slate-500">
                  {TYPE_LABELS[r.type]} • {r.url.slice(0, 60)}
                  {r.url.length > 60 ? "…" : ""}
                </p>
                {r.domains && r.domains.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {r.domains.map((d) => (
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
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-700">
                  {TYPE_LABELS[r.type]}
                </span>
                <Link href={`/studio/resources/${r.id}`}>
                  <Button variant="outline" size="sm">
                    Éditer
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  disabled={deletingId === r.id}
                  onClick={async () => {
                    if (!confirm("Supprimer définitivement cette ressource ?")) {
                      return;
                    }
                    setDeletingId(r.id);
                    try {
                      await deleteResource(r.id);
                      await queryClient.invalidateQueries({
                        queryKey: ["resources", "my"],
                      });
                    } finally {
                      setDeletingId(null);
                    }
                  }}
                >
                  Supprimer
                </Button>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      <Link href="/studio" className="inline-block text-sm font-medium text-slate-600 hover:text-slate-900">
        ← Retour au Studio
      </Link>
    </div>
  );
}

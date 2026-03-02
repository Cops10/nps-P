"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { getEnrollment } from "@/lib/api/enrollments";
import { markResourceCompleted } from "@/lib/api/enrollments";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { VideoPlayer } from "@/features/learn/VideoPlayer";
import { PdfViewer } from "@/features/learn/PdfViewer";
import { QuizViewer } from "@/features/learn/QuizViewer";

export default function ResourcePage({
  params,
}: {
  params: { id: string; resourceId: string };
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id: enrollmentId, resourceId: courseResourceId } = params;

  const { data: enrollment, isLoading, error } = useQuery({
    queryKey: ["enrollment", enrollmentId],
    queryFn: () => getEnrollment(enrollmentId),
    enabled: !!enrollmentId,
  });

  const item = enrollment?.course?.items?.find((i) => i.id === courseResourceId);

  async function handleComplete(score?: number) {
    try {
      await markResourceCompleted(enrollmentId, courseResourceId, score);
      queryClient.invalidateQueries({ queryKey: ["enrollment", enrollmentId] });
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
    } catch {
      // Ignore
    }
  }

  if (isLoading || !enrollment) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center">
        <Spinner className="h-8 w-8 text-brand-500" />
        <p className="mt-4 text-sm text-slate-500">Chargement…</p>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="space-y-4">
        <p className="font-medium text-red-600">
          Ressource introuvable
        </p>
        <Button variant="outline" onClick={() => router.back()}>
          Retour
        </Button>
      </div>
    );
  }

  const { resource } = item;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between gap-4"
      >
        <Link
          href={`/learn/${enrollmentId}`}
          className="text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          ← {enrollment.course.title}
        </Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <h1 className="text-2xl font-bold text-slate-900">{resource.title}</h1>
        {resource.description && (
          <p className="mt-2 text-slate-600">{resource.description}</p>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card"
      >
        {resource.type === "VIDEO" && (
          <VideoPlayer
            url={resource.url}
            onComplete={() => handleComplete()}
            isCompleted={item.isCompleted}
          />
        )}
        {resource.type === "PDF" && (
          <PdfViewer
            url={resource.url}
            onComplete={() => handleComplete()}
            isCompleted={item.isCompleted}
          />
        )}
        {resource.type === "QUIZ" && (
          <QuizViewer
            url={resource.url}
            onComplete={(score) => handleComplete(score)}
            isCompleted={item.isCompleted}
          />
        )}
      </motion.div>
    </div>
  );
}

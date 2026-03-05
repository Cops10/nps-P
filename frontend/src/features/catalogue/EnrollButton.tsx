"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { enroll } from "@/lib/api/enrollments";
import { getMyEnrollments } from "@/lib/api/enrollments";
import { Button } from "@/components/ui/Button";
import { queryKeys } from "@/lib/query/keys";
import { useOptimisticMutation } from "@/hooks/use-optimistic-mutation";

interface EnrollButtonProps {
  courseId: string;
}

export function EnrollButton({ courseId }: EnrollButtonProps) {
  const router = useRouter();
  
  const { execute, isLoading, error } = useOptimisticMutation(
    {
      mutationFn: () => enroll(courseId),
      queryKey: [...queryKeys.enrollments.myEnrollments] as string[],
      successMessage: "Inscription réussie",
      errorMessage: "Erreur lors de l'inscription",
      showToast: true,
      onSuccess: (result) => {
        router.push(`/learn/${result.id}`);
      },
      updateCache: (oldData: any[], variables: any) => {
        // Mise à jour optimiste : ajouter l'inscription temporaire
        const tempEnrollment = {
          id: 'temp-' + Date.now(),
          courseId,
          createdAt: new Date().toISOString(),
          status: 'in_progress' as const,
        };
        return oldData ? [...oldData, tempEnrollment] : [tempEnrollment];
      },
    }
  );

  const { data: enrollments = [] } = useQuery({
    queryKey: queryKeys.enrollments.myEnrollments,
    queryFn: getMyEnrollments,
  });

  const enrollment = enrollments.find((enr) => enr.courseId === courseId);

  async function handleEnroll() {
    await execute(courseId);
  }

  if (enrollment) {
    return (
      <Button onClick={() => router.push(`/learn/${enrollment.id}`)}>
        Continuer le parcours
      </Button>
    );
  }

  return (
    <div>
      <Button onClick={handleEnroll} loading={isLoading} disabled={isLoading}>
        S&apos;inscrire (gratuit)
      </Button>
      {error && (
        <p className="mt-2 text-sm text-red-600">
          {error instanceof Error ? error.message : "Erreur"}
        </p>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { enroll } from "@/lib/api/enrollments";
import { getMyEnrollments } from "@/lib/api/enrollments";
import { Button } from "@/components/ui/Button";

interface EnrollButtonProps {
  courseId: string;
}

export function EnrollButton({ courseId }: EnrollButtonProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: enrollments = [] } = useQuery({
    queryKey: ["enrollments"],
    queryFn: getMyEnrollments,
  });

  const enrollment = enrollments.find((enr) => enr.courseId === courseId);

  async function handleEnroll() {
    setError(null);
    setLoading(true);
    try {
      const result = await enroll(courseId);
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
      router.push(`/learn/${result.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
    }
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
      <Button onClick={handleEnroll} loading={loading} disabled={loading}>
        S&apos;inscrire (gratuit)
      </Button>
      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}

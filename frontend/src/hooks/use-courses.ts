import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import { getCourses, getCourse, enrollInCourse } from "@/lib/api/courses";
import { toast } from "./use-toast";

export function useCourses(filters?: string) {
  return useQuery({
    queryKey: filters ? queryKeys.courses.list(filters) : queryKeys.courses.lists(),
    queryFn: () => getCourses(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
}

export function useCourse(courseId: string) {
  return useQuery({
    queryKey: queryKeys.courses.detail(courseId),
    queryFn: () => getCourse(courseId),
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
    enabled: !!courseId,
  });
}

export function useCourseEnrollment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ courseId }: { courseId: string }) => enrollInCourse(courseId),
    onSuccess: () => {
      // Invalider les queries liées aux cours et aux inscriptions
      queryClient.invalidateQueries({ queryKey: queryKeys.courses.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.courses.enrollments() });
      
      toast.success("Inscription au cours réussie !");
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : "Erreur lors de l'inscription";
      toast.error(message);
    },
  });
}

export function useMyCourses() {
  return useQuery({
    queryKey: queryKeys.courses.enrollments(),
    queryFn: () => getCourses("enrolled"),
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });
}

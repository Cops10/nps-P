import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import { getCurrentUser } from "@/lib/api/me";
import { updateUser } from "@/lib/api/users";
import { toast } from "./use-toast";
import type { UserProfile } from "@/lib/types/user";

export function useProfile() {
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: queryKeys.profile.details(),
    queryFn: getCurrentUser,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });

  const updateProfileMutation = useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: Partial<UserProfile> }) =>
      updateUser(userId, data),
    onSuccess: (updatedUser) => {
      // Invalider les queries liées au profil
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.details() });
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.user() });
      
      toast.success("Profil mis à jour avec succès");
      return updatedUser;
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : "Erreur lors de la mise à jour";
      toast.error(message);
    },
  });

  return {
    profile: profileQuery.data,
    isLoading: profileQuery.isLoading,
    error: profileQuery.error,
    updateProfile: updateProfileMutation.mutate,
    isUpdating: updateProfileMutation.isPending,
  };
}

export function useProfileUpdate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: Partial<UserProfile> }) =>
      updateUser(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.details() });
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.user() });
    },
  });
}

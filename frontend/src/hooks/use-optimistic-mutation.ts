import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { toast } from "./use-toast";
import { ErrorHandler } from "@/lib/error/handler";
import { queryKeys } from "@/lib/query/keys";

interface UseOptimisticMutationOptions<TData, TVariables, TContext = unknown> {
  mutationFn: (variables: TVariables) => Promise<TData>;
  queryKey: string[];
  onSuccess?: (data: TData, variables: TVariables, context?: TContext) => void;
  onError?: (error: Error, variables: TVariables, context?: TContext) => void;
  onMutate?: (variables: TVariables) => Promise<TContext> | TContext;
  successMessage?: string;
  errorMessage?: string;
  showToast?: boolean;
  invalidateQueries?: string[][];
  updateCache?: (oldData: any, variables: TVariables) => any;
  rollbackCache?: (oldData: any, variables: TVariables) => any;
}

/**
 * Hook pour les mutations optimistes avec TanStack Query
 * Permet une UX instantanée tout en gérant les erreurs
 */
export function useOptimisticMutation<TData = unknown, TVariables = void, TContext = unknown>(
  options: UseOptimisticMutationOptions<TData, TVariables, TContext>
) {
  const queryClient = useQueryClient();

  const mutation = useMutation<TData, Error, TVariables, TContext>({
    mutationFn: options.mutationFn,
    
    // Mise à jour optimiste du cache
    onMutate: async (variables) => {
      // Annuler les requêtes en cours pour éviter les conflits
      await queryClient.cancelQueries({ queryKey: options.queryKey });
      
      // Sauvegarder les données précédentes pour rollback
      const previousData = queryClient.getQueryData(options.queryKey);
      
      // Mettre à jour le cache optimistement
      if (options.updateCache && previousData) {
        queryClient.setQueryData(options.queryKey, 
          options.updateCache(previousData, variables)
        );
      }
      
      // Exécuter le onMutate personnalisé si fourni
      if (options.onMutate) {
        return await options.onMutate(variables);
      }
      
      return { previousData } as TContext;
    },
    
    // Gestion des erreurs avec rollback
    onError: (error, variables, context) => {
      // Restaurer les données précédentes
      if (context && typeof context === 'object' && 'previousData' in context) {
        queryClient.setQueryData(options.queryKey, (context as any).previousData);
      }
      
      // Gestion d'erreur standardisée
      const apiError = ErrorHandler.handle(error);
      
      if (options.showToast) {
        toast.error(options.errorMessage || apiError.message);
      }
      
      if (options.onError) {
        options.onError(error, variables, context);
      }
    },
    
    // Succès de la mutation
    onSuccess: (data, variables, context) => {
      // Invalider les requêtes liées si nécessaire
      if (options.invalidateQueries) {
        options.invalidateQueries.forEach(queryKey => {
          queryClient.invalidateQueries({ queryKey });
        });
      }
      
      // Message de succès
      if (options.showToast && options.successMessage) {
        toast.success(options.successMessage);
      }
      
      // Callback personnalisé
      if (options.onSuccess) {
        options.onSuccess(data, variables, context);
      }
    },
    
    // Finalisation (succès ou erreur)
    onSettled: () => {
      // Refetch pour s'assurer que le cache est à jour
      queryClient.refetchQueries({ queryKey: options.queryKey });
    },
  });

  const execute = useCallback(
    (variables: TVariables) => mutation.mutate(variables),
    [mutation]
  );

  return {
    execute,
    mutate: mutation.mutate,
    mutateAsync: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook spécialisé pour les mutations de création
 */
export function useCreateMutation<TData, TVariables>(
  options: Omit<UseOptimisticMutationOptions<TData, TVariables>, 'updateCache'> & {
    queryKey: string[];
  }
) {
  return useOptimisticMutation<TData, TVariables>({
    ...options,
    updateCache: (oldData: any[], variables: TVariables) => {
      return oldData ? [...oldData, variables] : [variables];
    },
  });
}

/**
 * Hook spécialisé pour les mutations de mise à jour
 */
export function useUpdateMutation<TData, TVariables>(
  options: Omit<UseOptimisticMutationOptions<TData, TVariables>, 'updateCache'> & {
    queryKey: string[];
    getId: (item: TVariables) => string;
  }
) {
  return useOptimisticMutation<TData, TVariables>({
    ...options,
    updateCache: (oldData: any[], variables: TVariables) => {
      if (!oldData) return [variables];
      return oldData.map((item: any) => 
        options.getId(item) === options.getId(variables) ? variables : item
      );
    },
  });
}

/**
 * Hook spécialisé pour les mutations de suppression
 */
export function useDeleteMutation<TData, TVariables>(
  options: Omit<UseOptimisticMutationOptions<TData, TVariables>, 'updateCache'> & {
    queryKey: string[];
    getId: (item: TVariables) => string;
  }
) {
  return useOptimisticMutation<TData, TVariables>({
    ...options,
    updateCache: (oldData: any[], variables: TVariables) => {
      if (!oldData) return [];
      return oldData.filter((item: any) => 
        options.getId(item) !== options.getId(variables)
      );
    },
  });
}

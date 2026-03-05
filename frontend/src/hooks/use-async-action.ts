import { useState, useCallback } from "react";
import { toast } from "./use-toast";
import { ErrorHandler } from "@/lib/error/handler";

interface UseAsyncActionOptions<T = any> {
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
  successMessage?: string;
  errorMessage?: string;
  showToast?: boolean;
}

interface AsyncActionState {
  isLoading: boolean;
  error: string | null;
}

/**
 * Hook pour gérer les actions asynchrones sans dupliquer l'état de chargement
 * Remplace le pattern useState + isLoading dans tous les composants
 */
export function useAsyncAction<T = any>(options: UseAsyncActionOptions<T> = {}) {
  const [state, setState] = useState<AsyncActionState>({
    isLoading: false,
    error: null,
  });

  const execute = useCallback(
    async (action: () => Promise<T>): Promise<T | null> => {
      setState({ isLoading: true, error: null });

      try {
        const result = await action();
        
        // Succès
        setState({ isLoading: false, error: null });
        
        if (options.onSuccess) {
          options.onSuccess(result);
        }
        
        if (options.showToast && options.successMessage) {
          toast.success(options.successMessage);
        }
        
        return result;
      } catch (error) {
        // Utiliser le gestionnaire d'erreurs standardisé
        const apiError = ErrorHandler.handle(error);
        
        // Erreur
        setState({ isLoading: false, error: apiError.message });
        
        if (options.onError && error instanceof Error) {
          options.onError(error);
        }
        
        if (options.showToast) {
          toast.error(apiError.message);
        }
        
        return null;
      }
    },
    [options]
  );

  const reset = useCallback(() => {
    setState({ isLoading: false, error: null });
  }, []);

  return {
    execute,
    reset,
    isLoading: state.isLoading,
    error: state.error,
  };
}

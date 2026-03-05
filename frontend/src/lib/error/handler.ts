/**
 * Système de gestion d'erreurs standardisé
 * Permet une gestion cohérente des erreurs dans toute l'application
 */

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
  details?: any;
}

/**
 * Détermine si une erreur est une erreur réseau
 */
export function isNetworkError(error: unknown): error is Error {
  return error instanceof Error && (
    error.message.includes('fetch') ||
    error.message.includes('network') ||
    error.message.includes('ECONNREFUSED')
  );
}

/**
 * Détermine si une erreur est une erreur d'authentification
 */
export function isAuthError(error: unknown): boolean {
  if (error instanceof Error) {
    return error.message.includes('401') || 
           error.message.includes('Unauthorized') ||
           error.message.includes('Non autorisé');
  }
  return false;
}

/**
 * Détermine si une erreur est une erreur de validation
 */
export function isValidationError(error: unknown): boolean {
  if (error instanceof Error) {
    return error.message.includes('400') ||
           error.message.includes('Validation') ||
           error.message.includes('Invalid');
  }
  return false;
}

/**
 * Extrait un message d'erreur utilisateur-friendly
 */
export function getErrorMessage(error: unknown): string {
  // Erreur avec message
  if (error && typeof error === 'object' && 'message' in error) {
    const errorMessage = (error as any).message;
    
    // Erreurs réseau
    if (isNetworkError(error)) {
      return "Erreur de connexion. Vérifiez votre internet et réessayez.";
    }
    
    // Erreurs d'authentification
    if (isAuthError(error)) {
      return "Votre session a expiré. Veuillez vous reconnecter.";
    }
    
    // Erreurs de validation
    if (isValidationError(error)) {
      return "Les données envoyées sont invalides. Vérifiez votre saisie.";
    }
    
    // Erreurs serveur
    if (errorMessage.includes('500')) {
      return "Le serveur rencontre un problème. Réessayez plus tard.";
    }
    
    // Message d'erreur personnalisé
    return errorMessage;
  }
  
  // Erreur de type string
  if (typeof error === 'string') {
    return error;
  }
  
  // Erreur inconnue
  return "Une erreur inattendue est survenue.";
}

/**
 * Gestionnaire d'erreurs centralisé
 */
export class ErrorHandler {
  static handle(error: unknown, context?: string): ApiError {
    const message = getErrorMessage(error);
    const apiError: ApiError = { message };
    
    // Extraire le status code si disponible
    if (error && typeof error === 'object' && 'message' in error) {
      const errorMessage = (error as any).message;
      const statusMatch = errorMessage.match(/(\d{3})/);
      if (statusMatch) {
        apiError.status = parseInt(statusMatch[1]);
      }
    }
    
    // Logger l'erreur en développement
    if (process.env.NODE_ENV === 'development') {
      console.error(`[Error${context ? ` in ${context}` : ''}]`, error);
    }
    
    // Envoyer à un service de monitoring en production
    if (process.env.NODE_ENV === 'production') {
      // TODO: Intégrer Sentry ou autre service
      // Sentry.captureException(error, { context });
    }
    
    return apiError;
  }
  
  static async handleAsync<T>(
    operation: () => Promise<T>,
    context?: string
  ): Promise<{ data: T | null; error: ApiError | null }> {
    try {
      const data = await operation();
      return { data, error: null };
    } catch (error) {
      const apiError = this.handle(error, context);
      return { data: null, error: apiError };
    }
  }
}

/**
 * Hook React pour utiliser le gestionnaire d'erreurs
 */
export function useErrorHandler() {
  const handleError = (error: unknown, context?: string) => {
    return ErrorHandler.handle(error, context);
  };
  
  const handleAsync = async <T>(
    operation: () => Promise<T>,
    context?: string
  ) => {
    return ErrorHandler.handleAsync(operation, context);
  };
  
  return {
    handleError,
    handleAsync,
    isNetworkError,
    isAuthError,
    isValidationError,
    getErrorMessage,
  };
}

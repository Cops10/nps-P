import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Temps pendant lequel les données sont considérées comme fraîches
      staleTime: 5 * 60 * 1000, // 5 minutes
      
      // Temps pendant lequel les données restent en cache (garbage collection)
      gcTime: 10 * 60 * 1000, // 10 minutes
      
      // Nombre de tentatives de retry en cas d'erreur
      retry: (failureCount, error) => {
        // Ne pas réessayer pour les erreurs 4xx (client errors)
        if (error instanceof Error && error.message.includes("401")) {
          return false;
        }
        // Maximum 3 tentatives
        return failureCount < 3;
      },
      
      // Délai entre les retries (exponentiel)
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      
      // Ne pas rafraîchir automatiquement quand la fenêtre reprend le focus
      refetchOnWindowFocus: false,
      
      // Rafraîchir en arrière-plan si les données sont stale
      refetchOnReconnect: "always",
      
      // Temps d'attente maximum pour une requête
      queryKeyHashFn: (queryKey) => JSON.stringify(queryKey),
    },
    mutations: {
      // Retry pour les mutations (généralement moins agressif)
      retry: 1,
      
      // Délai entre les retries pour mutations
      retryDelay: 1000,
      
      // Ne pas lancer de mutation en parallèle avec la même clé
      networkMode: "online",
    },
  },
});

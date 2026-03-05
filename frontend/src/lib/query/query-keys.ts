// Clés de requête centralisées pour TanStack Query
// Évite les fautes de frappe et assure la cohérence

export const queryKeys = {
  // Authentification
  auth: {
    all: ["auth"] as const,
    user: () => ["auth", "user"] as const,
    token: () => ["auth", "token"] as const,
  },
  
  // Utilisateurs
  users: {
    all: ["users"] as const,
    lists: () => ["users", "list"] as const,
    list: (filters: string) => ["users", "list", { filters }] as const,
    details: () => ["users", "detail"] as const,
    detail: (id: string) => ["users", "detail", id] as const,
  },
  
  // Cours
  courses: {
    all: ["courses"] as const,
    lists: () => ["courses", "list"] as const,
    list: (filters: string) => ["courses", "list", { filters }] as const,
    details: () => ["courses", "detail"] as const,
    detail: (id: string) => ["courses", "detail", id] as const,
    enrollments: () => ["courses", "enrollments"] as const,
    enrollment: (courseId: string) => ["courses", "enrollments", courseId] as const,
  },
  
  // Domaines
  domains: {
    all: ["domains"] as const,
    lists: () => ["domains", "list"] as const,
    details: () => ["domains", "detail"] as const,
    detail: (id: string) => ["domains", "detail", id] as const,
  },
  
  // Ressources
  resources: {
    all: ["resources"] as const,
    lists: () => ["resources", "list"] as const,
    list: (filters: string) => ["resources", "list", { filters }] as const,
    details: () => ["resources", "detail"] as const,
    detail: (id: string) => ["resources", "detail", id] as const,
  },
  
  // Profil
  profile: {
    all: ["profile"] as const,
    details: () => ["profile", "detail"] as const,
    creator: () => ["profile", "creator"] as const,
    university: () => ["profile", "university"] as const,
  },
} as const;

// Type helpers pour une meilleure sécurité de type
export type QueryKey = typeof queryKeys;

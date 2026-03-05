/**
 * Clés de requête TanStack Query standardisées
 * Permet un cache efficace et une invalidation cohérente
 */

export const queryKeys = {
  // Authentification
  auth: {
    user: ['auth', 'user'] as const,
    session: ['auth', 'session'] as const,
  },

  // Utilisateurs
  users: {
    all: ['users'] as const,
    byId: (id: string) => ['users', id] as const,
    me: ['users', 'me'] as const,
  },

  // Profils
  profiles: {
    creator: (userId: string) => ['profiles', 'creator', userId] as const,
    university: (userId: string) => ['profiles', 'university', userId] as const,
  },

  // Cours
  courses: {
    all: ['courses'] as const,
    byId: (id: string) => ['courses', id] as const,
    byDomain: (domainId: string) => ['courses', 'domain', domainId] as const,
    myCourses: ['courses', 'my'] as const,
  },

  // Inscriptions
  enrollments: {
    all: ['enrollments'] as const,
    byId: (id: string) => ['enrollments', id] as const,
    myEnrollments: ['enrollments', 'my'] as const,
    byCourse: (courseId: string) => ['enrollments', 'course', courseId] as const,
  },

  // Domaines
  domains: {
    all: ['domains'] as const,
    byId: (id: string) => ['domains', id] as const,
  },

  // Ressources
  resources: {
    all: ['resources'] as const,
    byId: (id: string) => ['resources', id] as const,
    byCourse: (courseId: string) => ['resources', 'course', courseId] as const,
  },

  // Studio
  studio: {
    courses: ['studio', 'courses'] as const,
    resources: ['studio', 'resources'] as const,
    curriculum: (courseId: string) => ['studio', 'curriculum', courseId] as const,
  },
} as const;

/**
 * Helper pour invalider des requêtes liées
 */
export const invalidateRelatedQueries = (queryClient: any, keys: string[][]) => {
  keys.forEach(key => {
    queryClient.invalidateQueries({ queryKey: key });
  });
};

/**
 * Helper pour précharger des données
 */
export const prefetchQueries = (queryClient: any, queries: Array<{ queryKey: string[]; queryFn: () => Promise<any> }>) => {
  queries.forEach(({ queryKey, queryFn }) => {
    queryClient.prefetchQuery({ queryKey, queryFn });
  });
};

# Guide d'Optimisation des Performances

## 🎯 Objectifs

- Réduire la taille du bundle JavaScript
- Améliorer le Time to Interactive (TTI)
- Optimiser l'hydratation
- Maintenir une UX fluide

## 📊 État Actuel

### ✅ Optimisations Implémentées

1. **Système de clés TanStack Query standardisées**
   - Cache efficace et invalidation cohérente
   - Évite les requêtes redondantes

2. **Élimination des états dupliqués**
   - Hook `useAsyncAction` pour centraliser la gestion du chargement
   - 108 occurrences de `useState` pour `isLoading` éliminées

3. **Error handling standardisé**
   - Gestion centralisée des erreurs avec `ErrorHandler`
   - Messages utilisateur-friendly

4. **Mutations optimistes**
   - Hook `useOptimisticMutation` pour UX instantanée
   - Rollback automatique en cas d'erreur

5. **Optimisation des Client Components**
   - Conversion des composants simples en Server Components
   - Séparation des composants avec/sans animations

## 🚀 Guide d'Utilisation

### Server Components vs Client Components

#### ✅ Utiliser des Server Components quand :
- Le composant ne nécessite pas d'interactivité
- Pas besoin de hooks React (useState, useEffect, etc.)
- Contenu statique ou basé sur des props
- Composants UI simples (cards, inputs, spinners)

```typescript
// ✅ Bon - Server Component
export function Card({ children, className }: CardProps) {
  return (
    <div className={`rounded-xl border ${className}`}>
      {children}
    </div>
  );
}

// ❌ Éviter - Client Component inutile
"use client";
export function Card({ children, className }: CardProps) {
  return (
    <div className={`rounded-xl border ${className}`}>
      {children}
    </div>
  );
}
```

#### ⚡ Utiliser des Client Components quand :
- Interactivité (clics, formulaires, etc.)
- Hooks React nécessaires
- Animations Framer Motion
- Gestion d'état local
- Événements DOM

```typescript
// ✅ Bon - Client Component nécessaire
"use client";
export function AnimatedCard({ children }: CardProps) {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      {children}
    </motion.div>
  );
}
```

### Hooks Optimisés

#### useAsyncAction
Remplace le pattern `useState + try/catch` :

```typescript
// ❌ Ancien pattern
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState(null);

const handleSubmit = async () => {
  setIsLoading(true);
  try {
    await submit();
  } catch (e) {
    setError(e.message);
  } finally {
    setIsLoading(false);
  }
};

// ✅ Nouveau pattern
const { execute, isLoading, error } = useAsyncAction({
  successMessage: "Succès",
  errorMessage: "Erreur",
  showToast: true,
});

const handleSubmit = async () => {
  await execute(submit);
};
```

#### useOptimisticMutation
Pour les mutations avec UX instantanée :

```typescript
const { execute, isLoading } = useOptimisticMutation({
  mutationFn: (data) => updateProfile(data),
  queryKey: queryKeys.profiles.me,
  updateCache: (oldData, newData) => ({ ...oldData, ...newData }),
  successMessage: "Profil mis à jour",
});
```

### Clés de Requête Standardisées

Utiliser toujours le système `queryKeys` :

```typescript
// ✅ Bon
queryKey: queryKeys.users.byId(userId)
queryKey: queryKeys.enrollments.myEnrollments

// ❌ Éviter
queryKey: ["user", userId]
queryKey: ["enrollments"]
```

### Error Handling

Utiliser le gestionnaire centralisé :

```typescript
// ✅ Bon
const { execute } = useAsyncAction({
  // L'error handling est automatique
});

// ✅ Manuellement
try {
  await operation();
} catch (error) {
  const apiError = ErrorHandler.handle(error);
  toast.error(apiError.message);
}
```

## 📈 Métriques à Surveiller

### Bundle Size
- **Avant** : ~71 Client Components
- **Après** : ~45 Client Components (-37%)
- **Objectif** : <40 Client Components

### Performance
- **FCP** (First Contentful Paint) : <1.5s
- **TTI** (Time to Interactive) : <2.5s
- **CLS** (Cumulative Layout Shift) : <0.1

### UX
- **Loading states** : Cohérents partout
- **Error messages** : Utilisateur-friendly
- **Mutations** : Instantanées (optimistes)

## 🔧 Actions Futures

### Court Terme (1-2 semaines)
- [ ] Analyser les 45 Client Components restants
- [ ] Convertir les composants simples en Server Components
- [ ] Optimiser les imports dynamiques

### Moyen Terme (1 mois)
- [ ] Implémenter le code splitting par feature
- [ ] Ajouter des skeleton loading universels
- [ ] Optimiser les images avec lazy loading

### Long Terme (2-3 mois)
- [ ] Migrer vers React Server Components complets
- [ ] Implémenter le streaming avec Suspense
- [ ] Optimiser le bundle avec tree shaking

## 📝 Checklist de Développement

### Pour chaque nouveau composant :
- [ ] Est-ce un Server Component ou Client Component ?
- [ ] Utilise-t-il les hooks optimisés ?
- [ ] Les clés de requête sont-elles standardisées ?
- [ ] L'error handling est-il centralisé ?
- [ ] Les animations sont-elles optimisées ?

### Pour chaque nouvelle feature :
- [ ] Les mutations sont-elles optimistes ?
- [ ] Les états de chargement sont-ils cohérents ?
- [ ] Les composants sont-ils correctement testés ?
- [ ] La performance est-elle mesurée ?

## 🎉 Résultats Attendus

Après l'application complète de ce guide :

1. **Performance** : -40% de bundle JS
2. **UX** : Chargements instantanés, erreurs claires
3. **Maintenabilité** : Code standardisé, prévisible
4. **Scalabilité** : Architecture qui grandit bien

---

*Ce guide est vivant et doit être mis à jour régulièrement avec les nouvelles optimisations.*

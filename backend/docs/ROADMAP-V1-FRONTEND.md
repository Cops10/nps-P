# Roadmap V1 — Projet "P" (Frontend)

Réseau social éducatif : **Créateurs** (formations payantes), **Universités** (ressources gratuites + certification), **Apprenants** (parcours, progression, tests, certification).

**Backend :** NestJS + Prisma + PostgreSQL + JWT — Auth complète, RBAC (LEARNER, CREATOR, UNIVERSITY, ADMIN), profils enrichis, architecture prête pour formations, ressources, certifications, paiements, feed discovery.

**Objectif :** V1 frontend déployable en production en **4 à 6 mois** (équipe 2–4 devs frontend).

---

## Principes de la roadmap

- **Alignée backend** : chaque phase frontend correspond à des APIs backend disponibles ou en cours.
- **Valeur produit d’abord** : auth → catalogue → parcours → paiement/certification → discovery → polish.
- **Production-ready** : responsive, accessibilité de base, gestion d’erreurs, sécurité minimale (JWT, XSS, HTTPS).
- **Stack** : React ou Next.js, TypeScript obligatoire, design system cohérent, mobile-first.

---

## Stack recommandée

| Couche | Choix recommandé | Alternative |
|--------|-------------------|-------------|
| Framework | **Next.js 14+** (App Router) | Vite + React Router |
| Langage | TypeScript (strict) | — |
| State global | **Zustand** ou **TanStack Query** pour serveur | Redux Toolkit si besoin complexe |
| Auth / requêtes API | **TanStack Query** + client HTTP (axios/fetch) avec intercepteurs JWT | React Query + fetch |
| UI / Design system | **shadcn/ui** + Tailwind CSS | MUI, Chakra, ou custom |
| Formulaires | **React Hook Form** + **Zod** | Formik + Yup |
| Vidéo (feed discovery) | **react-player** ou **vidstack** | HTML5 video + custom controls |
| Routing | Next.js App Router (file-based) | React Router v6 |
| Tests | Vitest + React Testing Library | Jest + RTL |
| E2E | Playwright | Cypress |

**Justification Next.js :** SSR/SSG utiles pour SEO catalogue et landing, API routes optionnelles pour proxy, déploiement Vercel/Node simple. Si l’app est 100 % dashboard privé après login, Vite + React Router suffit.

---

## UX globale

- **Entrée** : Landing + CTA « Découvrir » / « Créer un compte ». Connexion / Inscription (email + mot de passe).
- **Après login** : redirection selon rôle vers un **hub** (dashboard léger) ou directement vers la zone principale (catalogue ou feed).
- **Apprenant** : Feed discovery (vidéos courtes) + Catalogue (formations gratuites / payantes) + Mes parcours (progression) + Mon profil + (plus tard) Mes certifications.
- **Créateur** : Studio (mes formations, ressources, analytics basiques) + Mon espace public (page profil) + Profil.
- **Université** : Espace université (cursus gratuits, examens, certifications) + Profil.
- **Admin** : Dashboard modération / config (scope minimal en V1).
- **Navigation** : Header avec logo, recherche (phase 2+), notifs (phase 5+), menu user (profil, déconnexion). Sidebar ou bottom nav sur mobile selon zone (catalogue vs studio).

---

## Phase 0 — Setup & architecture (2–3 semaines)

**Alignement backend :** Phase 0 backend (consolidation, health, doc API).

### Objectifs

- Projet créé, build et dev stables.
- Architecture dossiers claire, design system de base, auth technique (appel API + stockage token).
- Prêt à brancher les écrans métier.

### Pages

| Page | Route | Accès | Note |
|------|--------|--------|------|
| Landing | `/` | Public | Hero, valeur produit, CTA inscription / connexion. |
| Login | `/login` | Public | Formulaire email + password, lien « Mot de passe oublié » (placeholder en V1). |
| Register | `/register` | Public | Email, password, firstName, lastName, choix rôle (LEARNER par défaut). |
| Hub (post-login) | `/hub` ou `/dashboard` | Authentifié | Redirection selon rôle : liens vers Catalogue, Mes parcours, Studio, etc. (shell minimal). |

### Composants majeurs

- **Layouts** : `PublicLayout` (landing, login, register), `AppLayout` (header + sidebar ou bottom nav + outlet).
- **Auth** : `AuthGuard` (redirect si pas de token), `RoleGuard` (optionnel, selon rôle).
- **UI de base** : Bouton, Input, Card, Container, Logo, lien « Mot de passe oublié » (désactivé ou modal « bientôt »).
- **Design system** : tokens (couleurs, espacements, typo), thème clair (dark en phase 6 si temps).

### Architecture dossiers (exemple Next.js App Router)

```
src/
  app/
    (public)/           # layout public
      page.tsx          # landing
      login/
      register/
    (app)/              # layout authentifié
      layout.tsx        # AppLayout + AuthGuard
      hub/
      catalogue/
      ...
  components/
    ui/                 # design system (Button, Input, Card…)
    layout/             # Header, Sidebar, Footer
    auth/               # AuthGuard, RoleGuard
  features/             # par domaine (auth, catalogue, progression…)
    auth/
    profile/
  lib/
    api/                # client HTTP, intercepteurs, base URL
    auth/               # storage token, getCurrentUser, logout
    types/              # User, Role, etc.
  hooks/
  stores/               # Zustand si besoin (ex. user minimal)
```

### API nécessaires

- `POST /api/auth/register` — body : email, password, firstName, lastName (rôle optionnel selon backend).
- `POST /api/auth/login` — body : email, password → `{ access_token }`.
- `GET /api/auth/me` — header `Authorization: Bearer <token>` → user (userId, email, role, etc.).

### Logique frontend critique

- **Stockage JWT** : `localStorage` ou `sessionStorage` (ou cookie httpOnly si backend le gère). Choix : `localStorage` pour simplicité V1 ; documenter risque XSS et durcir en phase 6 (cookie httpOnly si possible).
- **Client HTTP** : instance unique (axios ou fetch), intercepteur qui ajoute `Authorization: Bearer <token>` à chaque requête ; sur 401, clear token + redirect vers `/login`.
- **Hydratation user** : après login/register, stocker token puis appeler `GET /api/auth/me` et stocker l’utilisateur (state ou store) ; `AppLayout` ou provider affiche user (nom, avatar) et gère la redirection si non authentifié.
- **Redirection post-login** : selon `user.role` → `/hub` ou directement `/catalogue` / `/feed` (définir une règle unique).

### Complexité estimée

**Moyenne.** Setup Next.js + Tailwind + structure + 4 pages + auth flow bien testé. Risque : gestion des erreurs API (401, 400, réseau) et messages utilisateur clairs.

### Livrable Phase 0

- App qui build et tourne en dev.
- Inscription, connexion, déconnexion, accès à une page hub protégée avec infos user.
- Design system de base (boutons, champs, cartes) et layouts public / app.

---

## Phase 1 — Auth & profils (2–3 semaines)

**Alignement backend :** API User (`GET/PATCH /api/users/:id`), éventuellement CreatorProfile / UniversityProfile (backend Phase 0).

### Objectifs

- Profil utilisateur consultable et éditable (nom, bio, avatar).
- Gestion propre des erreurs (validation, 403, 404) et feedback utilisateur.
- Base pour écrans « Mon espace » créateur / université plus tard.

### Pages

| Page | Route | Accès | Note |
|------|--------|--------|------|
| Mon profil | `/profile` ou `/profile/me` | Authentifié | Vue + édition (firstName, lastName, bio, avatar). |
| Profil public (autre user) | `/profile/:id` | Authentifié (ou public si produit le souhaite) | Lecture seule, lien depuis catalogue / feed. |

### Composants majeurs

- **ProfileForm** : formulaire édition (React Hook Form + Zod), champs firstName, lastName, bio, upload avatar (upload vers backend ou S3 selon API).
- **Avatar** : affichage + upload (preview avant envoi), fallback initiales.
- **ErrorBoundary** + messages d’erreur API (toast ou inline).

### API nécessaires

- `GET /api/users/:id` — détail user (sans password).
- `PATCH /api/users/:id` — body partiel (firstName, lastName, bio, avatarUrl).
- Si backend fournit : `GET/PATCH` profils créateur/université (sinon placeholder ou champs étendus sur User).

### Logique frontend critique

- Vérifier `req.user.userId === :id` ou rôle ADMIN côté backend ; front : n’afficher « Modifier » que pour le propre profil (ou admin).
- Optimistic update ou invalidation TanStack Query après PATCH pour mise à jour immédiate de l’UI.
- Upload avatar : si backend attend une URL, prévoir endpoint upload (backend) ou intégration S3 presigned URL (phase ultérieure) ; en attendant, champ `avatarUrl` texte possible.

### Complexité estimée

**Moyenne.** Formulaires, validation, upload optionnel. Peu de logique métier lourde.

### Livrable Phase 1

- Page « Mon profil » éditables avec persistance. Page profil public (lecture). Gestion erreurs et feedback cohérents.

---

## Phase 2 — Catalogue & formations (3–4 semaines)

**Alignement backend :** Phase 1 backend (ressources, formations, parcours, CRUD).

### Objectifs

- Apprenants : découvrir et parcourir le catalogue de formations (gratuites université, payantes créateur).
- Créateurs / Universités : accès à leur espace de création (studio) — liste et édition basique de leurs formations.

### Pages

| Page | Route | Accès | Note |
|------|--------|--------|------|
| Catalogue | `/catalogue` | Authentifié (ou public) | Liste formations, filtres (gratuit/payant, domaine, recherche). |
| Détail formation | `/catalogue/:courseId` | Idem | En-tête formation, objectifs, programme (liste de ressources), CTA « S’inscrire » / « Acheter » (phase 4). |
| Studio (créateur / université) | `/studio` | CREATOR / UNIVERSITY / ADMIN | Liste mes formations, bouton « Nouvelle formation ». |
| Création / édition formation | `/studio/courses/new`, `/studio/courses/:id` | CREATOR / UNIVERSITY / ADMIN | Formulaire formation (titre, description, type gratuit/payant, prix si payant). |
| Édition ressources (parcours) | `/studio/courses/:id/curriculum` | Idem | Ordre des ressources (vidéo, PDF, quiz), ajout / suppression. |

### Composants majeurs

- **CourseCard** : vignette formation (image, titre, type gratuit/payant, prix, auteur ou université).
- **CourseList** : grille ou liste de CourseCard, pagination ou infinite scroll.
- **Filters** : filtres catalogue (type, domaine, recherche texte).
- **CourseHeader** : titre, description, CTA, programme (liste de ressources avec ordre).
- **CurriculumEditor** : liste ordonnée de ressources, drag-and-drop (ex. dnd-kit), types VIDEO, PDF, QUIZ.
- **ResourceForm** : modal ou page pour ajouter/éditer une ressource (titre, type, URL ou fichier, durée si vidéo).

### API nécessaires

- `GET /api/courses` (ou équivalent) — liste avec query params (type, domain, search, page).
- `GET /api/courses/:id` — détail + ressources ordonnées.
- `POST /api/courses`, `PATCH /api/courses/:id` — création / édition (créateur / université).
- `GET /api/courses/:id/resources` ou ressources incluses dans détail.
- `POST/PATCH/DELETE` ressources et ordre du parcours (selon design backend).

### Logique frontend critique

- Catalogue : gestion états vide, chargement, erreur. Cache TanStack Query avec invalidation après création/édition.
- Studio : vérifier rôle (CREATOR/UNIVERSITY) côté front pour afficher/masquer liens ; le backend renvoie 403 si non autorisé.
- Ordre des ressources : envoi ordre au backend après drag (liste d’ids ou positions).

### Complexité estimée

**Élevée.** Catalogue + studio + édition parcours = beaucoup d’écrans et d’interactions. Prioriser catalogue lecture puis studio minimal.

### Livrable Phase 2

- Catalogue consultable avec filtres. Détail formation avec programme. Studio : liste formations + création/édition formation + édition curriculum (ressources ordonnées).

---

## Phase 3 — Parcours & progression (2–3 semaines)

**Alignement backend :** Phase 2 backend (inscriptions, progression).

### Objectifs

- Apprenant : voir « Mes parcours », entrer dans un parcours, consulter les ressources, marquer comme complété (vidéo vue, quiz fait).
- Affichage clair de la progression (barre ou pourcentage) et déblocage de la suite (ex. test de qualification quand parcours complété).

### Pages

| Page | Route | Accès | Note |
|------|--------|--------|------|
| Mes parcours | `/my-courses` ou `/dashboard/courses` | LEARNER | Liste inscriptions avec progression (%). |
| Parcours en cours | `/my-courses/:enrollmentId` ou `/learn/:enrollmentId` | LEARNER | Liste des ressources, état complété / en cours, CTA « Continuer ». |
| Lecteur ressource | `/learn/:enrollmentId/resources/:resourceId` | LEARNER | Vidéo (player) ou PDF (viewer) ou quiz (questions). Enregistrement progression (complété, score). |

### Composants majeurs

- **EnrollmentCard** : formation, pourcentage, date d’inscription, lien « Continuer ».
- **ProgressBar** : global parcours + par ressource (complété / non complété).
- **VideoPlayer** : lecture vidéo, événement « complété » (ou seuil % regardé) envoyé à l’API.
- **PdfViewer** : iframe ou lib (ex. react-pdf) pour PDF, bouton « Marquer comme lu ».
- **QuizRunner** : enchaînement questions, envoi réponses, affichage score et « Complété ».

### API nécessaires

- `GET /api/enrollments` (ou `/api/me/enrollments`) — liste inscriptions avec progression.
- `POST /api/enrollments` — inscription à une formation (gratuite ; payante après phase 4).
- `GET /api/enrollments/:id` — détail + ressources + état de progression par ressource.
- `POST /api/progress` (ou équivalent) — marquer ressource complétée / enregistrer score quiz.

### Logique frontend critique

- Déblocage séquentiel : n’afficher « Test de qualification » que si parcours 100 % ou règle backend (ex. flag `canTakeQualificationTest`).
- Envoi progression : debounce ou envoi à la fin (vidéo : on ended ; quiz : à la soumission). Gérer offline léger (retry ou message « Réessayer »).
- Gestion 403/404 (parcours non acheté, ressource hors périmètre) avec message clair et redirection.

### Complexité estimée

**Élevée.** Player vidéo, PDF, quiz avec état et sync API. Bien décomposer par type de ressource.

### Livrable Phase 3

- « Mes parcours » avec progression. Parcours en cours avec liste de ressources et état complété. Lecteur vidéo/PDF/quiz avec enregistrement de la progression.

---

## Phase 4 — Paiement & test de qualification (3–4 semaines)

**Alignement backend :** Phase 3 (tests, certification) + Phase 4 (paiements Stripe).

### Objectifs

- Achat formation payante (créateur) : checkout, redirection Stripe, retour succès → inscription créée.
- Test de qualification (université) : après parcours complété, paiement du test → passage au test → résultat et déblocage examen si réussi.
- UX claire : panier ou paiement direct, confirmation, erreurs (paiement refusé, session expirée).

### Pages

| Page | Route | Accès | Note |
|------|--------|--------|------|
| Checkout formation | `/catalogue/:courseId/checkout` ou modal | LEARNER | Récap formation + prix, CTA « Payer » → redirect Stripe. |
| Retour paiement | `/payment/success`, `/payment/cancel` | LEARNER | Success : message + lien vers « Mes parcours ». Cancel : retour catalogue ou formation. |
| Test de qualification | `/learn/:enrollmentId/qualification-test` | LEARNER | Affichage test (questions), timer optionnel, soumission, résultat (réussi / échoué). |
| Paiement test de qualification | `/learn/:enrollmentId/qualification-test/checkout` | LEARNER | Récap prix test, CTA paiement, puis accès au test. |
| (Optionnel) Inscription examen | `/learn/:enrollmentId/certification-exam` | LEARNER | Après test réussi : formulaire inscription examen (en ligne / présentiel selon backend). |

### Composants majeurs

- **CheckoutSummary** : récap formation ou test, prix, bouton « Payer ».
- **StripeCheckout** : intégration Stripe (Elements ou Payment Element) ou simple redirect vers Stripe Checkout Session (backend renvoie l’URL).
- **QualificationTestView** : même logique que QuizRunner mais avec règles métier (une tentative, timer, résultat bloquant).
- **PaymentStatus** : écran succès / échec avec message et CTA.

### API nécessaires

- `POST /api/orders` ou `POST /api/checkout/session` — création session Stripe (formation ou test), retour `sessionId` ou `url`.
- Webhook Stripe géré côté backend ; front : après redirect success, `GET /api/enrollments` ou `GET /api/me/qualification-test/:id` pour afficher le nouveau statut.
- `GET /api/enrollments/:id/qualification-test` — statut (payé ou non, déjà passé, résultat).
- `POST /api/qualification-test/:id/start`, `POST /api/qualification-test/:id/submit` — démarrage et soumission du test (selon design backend).

### Logique frontend critique

- Ne jamais stocker de carte côté front ; tout passe par Stripe (redirect ou Elements).
- Après retour de Stripe success : appeler une API pour rafraîchir l’état (enrollment créé, test débloqué) ou invalider les queries TanStack Query.
- Gestion annulation : pas d’inscription créée, message clair.

### Complexité estimée

**Élevée.** Intégration paiement, flux multi-étapes, gestion erreurs et edge cases (timeout, fermeture fenêtre).

### Livrable Phase 4

- Achat formation payante fonctionnel (checkout → succès → parcours débloqué). Paiement test de qualification puis passage au test et affichage du résultat (réussi / échoué) avec déblocage examen si réussi.

---

## Phase 5 — Discovery feed (2–3 semaines)

**Alignement backend :** Phase 5 backend (vidéos courtes, feed).

### Objectifs

- Flux vertical de vidéos courtes (type Reels/TikTok) pour découvrir des formations.
- Swipe ou scroll vertical, lecture auto, lien vers la formation associée.
- Expérience mobile-first.

### Pages

| Page | Route | Accès | Note |
|------|--------|--------|------|
| Feed discovery | `/feed` ou `/` (si priorité discovery) | Authentifié (ou public) | Liste verticale de cartes vidéo, une visible à la fois ou scroll continu. |
| Détail formation depuis feed | `/catalogue/:courseId` | Idem | Réutilisation page catalogue. |

### Composants majeurs

- **FeedContainer** : viewport fullscreen ou quasi, gestion scroll/snap ou swipe (ex. react-swipeable, ou CSS scroll-snap).
- **DiscoveryVideoCard** : player vidéo (muted autoplay), titre formation, auteur/université, CTA « Voir la formation ».
- **VideoPlayer** : autoplay, loop optionnel, pause on scroll out of view (IntersectionObserver), contrôles minimaux (son, pause, lien formation).

### API nécessaires

- `GET /api/feed` — liste paginée de vidéos discovery (id, url, formationId, titre, auteur, etc.).

### Logique frontend critique

- Performance : lazy load vidéos (ne charger la source que quand la carte est visible ou proche).
- Autoplay : politiques navigateur (muted souvent requis). Fallback image + bouton play si autoplay interdit.
- Accessibilité : contrôles clavier, focus, éviter piège de focus dans le feed.

### Complexité estimée

**Moyenne à élevée.** UX « Reels-like » demande soin (scroll, perf, mobile). V1 = scroll vertical simple + une vidéo visible à la fois + CTA formation.

### Livrable Phase 5

- Feed discovery avec vidéos courtes, lecture fluide, CTA vers détail formation. Expérience utilisable sur mobile et desktop.

---

## Phase 6 — Production-ready polish (2–3 semaines)

**Alignement backend :** Phase 6 backend (logs, CI/CD, monitoring).

### Objectifs

- App déployable, stable, avec gestion d’erreurs et sécurité de base.
- Accessibilité minimale, SEO si contenu public, performance acceptable.
- Documentation déploiement et variables d’environnement.

### Pages / écrans

- Pas de nouvelles pages métier ; amélioration de toutes les pages existantes (messages d’erreur, états vides, chargement).
- Page **404** et **500** (ou erreur générique) avec CTA retour accueil / connexion.
- (Optionnel) Page **Maintenance** si backend en downtime.

### Composants et chantiers

- **ErrorBoundary** global + boundaries par zone (catalogue, feed, studio).
- **Toasts / notifications** : succès, erreur, info (ex. react-hot-toast, sonner).
- **Loading states** : squelettes (catalogue, profil, parcours) au lieu de spinners bruts.
- **SEO** : meta titles/descriptions sur landing, catalogue, détail formation (Next.js metadata).
- **Security** : pas de stockage de données sensibles en clair ; token en localStorage documenté ; si possible migration vers cookie httpOnly (nécessite backend). Headers CSP de base si déployé (config hébergeur).
- **Env** : `NEXT_PUBLIC_API_URL` (ou équivalent), pas de secrets en `NEXT_PUBLIC_*` sauf URL publique.
- **Tests** : couverture critique (auth flow, formulaire profil, appel catalogue) avec RTL + mocks API. E2E Playwright sur parcours clé (login → catalogue → détail formation).
- **CI** : lint, typecheck, tests, build sur chaque PR. Déploiement (Vercel/Netlify ou Docker) sur preview + prod.
- **Perf** : lazy load routes lourdes (studio, feed), images avec composant Image Next.js, vérification Core Web Vitals.

### Complexité estimée

**Moyenne.** Beaucoup de petits pas ; prioriser erreurs, chargements, déploiement et une poignée de tests E2E.

### Livrable Phase 6

- Application déployée en staging puis production. Gestion d’erreurs et états de chargement cohérents. Documentation déploiement. Pipeline CI et au moins un scénario E2E critique.

---

## Synthèse des phases

| Phase | Thème | Durée estimée | Complexité |
|-------|--------|----------------|------------|
| 0 | Setup & architecture | 2–3 sem. | Moyenne |
| 1 | Auth & profils | 2–3 sem. | Moyenne |
| 2 | Catalogue & formations | 3–4 sem. | Élevée |
| 3 | Parcours & progression | 2–3 sem. | Élevée |
| 4 | Paiement & test qualification | 3–4 sem. | Élevée |
| 5 | Discovery feed | 2–3 sem. | Moyenne à élevée |
| 6 | Production-ready polish | 2–3 sem. | Moyenne |

**Total : ~18–23 semaines (4,5 à 6 mois)** pour une équipe de 2–4 devs frontend, en supposant que le backend suit la roadmap backend en parallèle.

---

## Dépendances frontend ↔ backend

| Phase frontend | APIs backend nécessaires |
|----------------|---------------------------|
| 0 | Auth (register, login, me) |
| 1 | Users (GET/PATCH), éventuellement CreatorProfile / UniversityProfile |
| 2 | Courses (CRUD), Resources, Curriculum |
| 3 | Enrollments, Progress |
| 4 | Orders / Checkout Stripe, QualificationTest (start, submit, result) |
| 5 | Feed (GET /api/feed) |
| 6 | Aucune nouvelle API |

---

## Recommandations

1. **Next.js** : choisir App Router et Server Components où utile (landing, catalogue public) ; Client Components pour tout ce qui est auth, formulaires, lecteurs.
2. **State** : TanStack Query pour tout ce qui vient de l’API ; Zustand uniquement pour état UI global (sidebar ouverte, thème) ou user minimal si pas dans React Query.
3. **Design system** : figer tokens (couleurs, espacements) en Phase 0 ; ajouter composants au fil de l’eau (Phase 2 très consommatrice).
4. **Mobile-first** : maquettes mobile d’abord, surtout pour feed et parcours apprenant.
5. **Priorisation** : si délai serré, réduire Phase 5 (feed simple sans algorithme) et Phase 6 (polish minimal mais erreurs + déploiement obligatoires).

Cette roadmap frontend V1 est alignée avec la roadmap backend et vise une **V1 déployable en production en 4 à 6 mois** avec une équipe de 2–4 développeurs frontend.

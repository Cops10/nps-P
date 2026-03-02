# Roadmap V1 — Projet "P" (Backend)

Réseau social éducatif : Créateurs, Universités, Apprenants. Objectif : compétences accessibles (ressources gratuites) + monétisation expertise & certification officielle.

---

## 1. État actuel du backend

| Élément | Statut |
|--------|--------|
| **Stack** | NestJS 11, Prisma 5, PostgreSQL, JWT |
| **Modèle de données** | Un seul modèle : `User` (id, email, password, firstName, lastName, role, bio, avatarUrl, isActive, deletedAt) |
| **Rôles** | `LEARNER`, `CREATOR`, `UNIVERSITY`, `ADMIN` (enum existant, pas de profils métier dédiés) |
| **Auth** | Inscription, connexion, JWT, route `GET /api/auth/me` |
| **Users** | CRUD profil (GET/PATCH/DELETE) avec règle « propre profil ou ADMIN » |
| **Sécurité** | Mots de passe exclus des réponses, guard SameUserOrAdmin, préfixe `/api`, CORS, ConfigModule (.env) |
| **Manquant** | Tous les domaines métier : formations, ressources, parcours, tests, certifications, paiements, flux discovery |

---

## 2. Écart vision ↔ backend actuel

| Besoin métier | Backend actuel | À construire |
|---------------|----------------|--------------|
| Créateurs (studio, ventes) | Rôle CREATOR uniquement | Profil Créateur, formations payantes, ressources (PDF, quiz, vidéos), paiements |
| Universités (ressources gratuites, certification) | Rôle UNIVERSITY uniquement | Profil Université, cursus gratuits, ressources, tests de qualification (payants), examens, diplômes |
| Apprenants (découverte, parcours, certification) | Rôle LEARNER uniquement | Parcours suivis, achats formations, passage tests, inscriptions examens, certificats obtenus |
| Flux discovery (type Reels/TikTok) | Rien | Entités « vidéos courtes », feed, algorithmique basique |
| Monétisation | Rien | Intégration paiement (qualification test, formations créateurs) |
| Certification officielle | Rien | Modèle examen/diplôme, lien Université ↔ compétence |

---

## 3. Principes de la roadmap

- **V1 = production-ready** : déploiement possible, sécurité et stabilité minimales.
- **Par phases** : fondations → cœur métier → monétisation & certification → discovery & polish.
- **Livrable par phase** : schéma Prisma + API + règles métier claires, sans tout le front.

---

## 4. Phases détaillées

### Phase 0 — Consolidation (1–2 semaines)

**Objectif :** Base solide et prête à accueillir les nouveaux modules.

| Tâche | Détail |
|-------|--------|
| Profils métier liés à `User` | Tables `CreatorProfile` et `UniversityProfile` (1-1 avec User selon role). Champs : nom affiché, description, logo/avatar, lien, statut vérification (université), etc. |
| RBAC cohérent | Utiliser systématiquement `RolesGuard` + décorateur `@Roles()` sur les routes (ex. création formation réservée CREATOR/ADMIN). |
| Santé & déploiement | Route `GET /api/health` (DB + app). Préparer Docker (Dockerfile + docker-compose pour app + Postgres) pour dev et prod. |
| Sécurité renforcée | Helmet, rate limiting (global ou sur auth), validation stricte des DTOs, pas de `any` résiduels. |
| Documentation API | OpenAPI/Swagger sur `/api/docs` pour faciliter le travail front et partenaire. |

**Livrable :** Backend déployable en conteneur, rôles appliqués, santé + doc API.

---

### Phase 1 — Ressources & parcours (3–4 semaines)

**Objectif :** Modéliser contenus pédagogiques et parcours (créateurs + universités).

| Tâche | Détail |
|-------|--------|
| Domaine / compétence | Table `Domain` ou `Skill` (ex. « Anglais », « TOEIC »). Liens avec créateurs et universités. |
| Ressources | Tables `Resource`, `ResourceType` (VIDEO, PDF, QUIZ). Métadonnées (titre, durée, ordre), stockage fichier (URL ou clé S3). Liens vers créateur ou université. |
| Formations / cursus | Table `Formation` ou `Course` : titre, description, type (PAID_CREATOR / FREE_UNIVERSITY), prix si payant, owner (CreatorProfile ou UniversityProfile). |
| Parcours | Table `FormationResource` ou équivalent : ordre des ressources dans une formation. |
| API CRUD (créateurs / universités) | Création/édition formations et ressources, protégée par rôle (CREATOR/UNIVERSITY/ADMIN). Apprenants : lecture seule (liste formations, détail, ressources d’un parcours). |

**Livrable :** Un créateur peut créer une formation payante avec vidéos/PDF/quiz ; une université peut créer un cursus gratuit avec ressources. Les apprenants peuvent consulter le catalogue.

---

### Phase 2 — Apprenant : inscriptions & progression (2–3 semaines)

**Objectif :** Suivi de parcours et progression.

| Tâche | Détail |
|-------|--------|
| Inscription parcours | Table `Enrollment` (apprenant, formation, date, statut). Règles : formation gratuite → inscription directe ; formation payante → après paiement (Phase 3). |
| Progression | Table `Progress` (enrollment, resource, completedAt, score quiz éventuel). Calcul « parcours complété » pour débloquer la suite (ex. test de qualification). |
| API | Inscription à une formation (gratuite), enregistrement progression (vidéo vue, quiz répondu), endpoint « mon parcours / ma progression ». |

**Livrable :** Un apprenant peut s’inscrire à un cursus gratuit et marquer sa progression (ressources complétées).

---

### Phase 3 — Tests & certification (3–4 semaines)

**Objectif :** Tests de qualification (payants) et examen de certification (universités).

| Tâche | Détail |
|-------|--------|
| Modèle quiz / test | Tables `Quiz`, `Question`, `Option`, `Attempt`, `AttemptAnswer`. Réutilisable pour quiz de formation et pour test de qualification. |
| Test de qualification | Entité `QualificationTest` liée à une formation (université). Une fois le parcours complété, l’apprenant peut payer pour passer le test. Résultat : réussi / non réussi → déblocage examen si réussi. |
| Examen certification | Entité `CertificationExam` (liée formation université, type ONLINE/IN_PERSON). Inscription conditionnée par test de qualification réussi. |
| Diplôme / certificat | Table `Certification` ou `Diploma` : apprenant, formation, université, date obtention, statut. Génération PDF ou stockage preuve (optionnel en V1). |
| API | Passage quiz, envoi test de qualification, inscription examen, enregistrement résultat et délivrance certificat (côté admin ou processus métier). |

**Livrable :** Parcours gratuit → test de qualification payant → examen → certificat (flux métier implémenté côté backend).

---

### Phase 4 — Paiements (2–3 semaines)

**Objectif :** Sécuriser les revenus (créateurs + tests de qualification).

| Tâche | Détail |
|-------|--------|
| Intégration paiement | Stripe (ou partenaire local) : checkout session, webhooks (paiement réussi, remboursement). |
| Modèle | Tables `Order` / `Payment` : utilisateur, type (FORMATION_PURCHASE / QUALIFICATION_TEST), référence (formation ou test), montant, statut, id paiement externe. |
| Règles métier | Après paiement réussi : créer enrollment (formation payante) ou débloquer passage au test de qualification. |
| Sécurité | Ne jamais traiter un paiement côté client seul ; tout valider via webhook + idempotence. |

**Livrable :** Achat formation créateur et paiement test de qualification opérationnels.

---

### Phase 5 — Discovery & vidéos courtes (2–3 semaines)

**Objectif :** Flux de découverte (type Reels/TikTok) pour attirer vers formations.

| Tâque | Détail |
|-------|--------|
| Vidéos courtes | Table `ShortVideo` ou `DiscoveryVideo` : créateur/université, formation liée, URL, durée, métadonnées. |
| Feed | Endpoint `GET /api/feed` (paginé) : liste de vidéos courtes (ordre par date ou score simple). Filtres optionnels (domaine, créateur, université). |
| Analytics léger | Vues, likes (tables ou champs dédiés) pour tri futur. |

**Livrable :** API feed de vidéos de découverte pointant vers les formations.

---

### Phase 6 — Production-ready (1–2 semaines)

**Objectif :** Stabilité, observabilité, déploiement.

| Tâche | Détail |
|-------|--------|
| Logs & erreurs | Logging structuré (ex. Pino), gestion erreurs globale (filtre d’exceptions Nest). |
| Secrets & env | Toutes les clés en variables d’environnement ; aucun secret en dur. Rappel dans .env.example. |
| Rate limiting & CORS | Limites par IP/route (déjà évoqué en Phase 0), CORS restreint aux origines autorisées en prod. |
| CI/CD | Pipeline (tests, build, migration) et déploiement (staging puis prod). |
| Backup & migrations | Stratégie backup DB ; migrations Prisma reproductibles et documentées. |

**Livrable :** Backend déployé, monitoré, prêt pour un lancement V1.

---

## 5. Synthèse des jalons

| Phase | Thème | Durée estimée |
|-------|--------|----------------|
| 0 | Consolidation (profils, RBAC, health, Docker, sécurité, doc API) | 1–2 sem. |
| 1 | Ressources & parcours (formations, contenus, CRUD) | 3–4 sem. |
| 2 | Inscriptions & progression apprenant | 2–3 sem. |
| 3 | Tests & certification (quiz, qualification, examen, diplôme) | 3–4 sem. |
| 4 | Paiements (Stripe, orders, webhooks) | 2–3 sem. |
| 5 | Discovery (vidéos courtes, feed) | 2–3 sem. |
| 6 | Production-ready (logs, CI/CD, backup) | 1–2 sem. |

**Total ordre de grandeur : 14–21 semaines** (équipe petite/moyenne), selon parallélisation et priorités client.

---

## 6. Recommandations

1. **Ordre strict** : Phase 0 avant tout (sécurité et structure). Puis 1 → 2 → 3 ; Phase 4 peut avancer en parallèle de 3 une fois le modèle qualification/examen fixé.
2. **Discovery (Phase 5)** : peut être réduite en V1 (feed simple sans algo) si la priorité est certification + paiements.
3. **Universités** : prévoir dès la Phase 1 un statut « vérifié » (ex. `UniversityProfile.verified`) et une politique de qui peut délivrer des certificats.
4. **Versioning API** : préfixe `/api/v1` dès la Phase 0 pour éviter les casses lors d’évolutions.

Cette roadmap aligne le backend actuel (User + Auth + Users) avec la vision du projet "P" et mène à une **V1 production-ready** claire et planifiable.

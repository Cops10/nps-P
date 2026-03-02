# Frontend — Projet P

Réseau social éducatif : application Next.js (Phase 0).

## Prérequis

- Node.js 18+
- Backend lancé (voir `../backend`) sur le port 3000

## Installation

```bash
cd frontend
npm install
```

## Logo

Copiez le logo du projet dans le dossier public pour qu’il s’affiche dans le header :

```bash
copy ..\logo_nps-P\p.jpeg public\logo.jpeg
```

(sous PowerShell ; sous bash : `cp ../logo_nps-P/p.jpeg public/logo.jpeg`)

## Configuration

Créez un fichier `.env.local` à la racine de `frontend` (voir `.env.example`) :

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Lancement

- **Dev** : `npm run dev` — frontend sur http://localhost:3001
- **Build** : `npm run build`
- **Prod** : `npm run start`

## Structure Phase 0

- **Landing** (`/`) : hero + CTA inscription / connexion
- **Login** (`/login`) : formulaire email + mot de passe
- **Register** (`/register`) : inscription (email, password, firstName, lastName)
- **Hub** (`/hub`) : tableau de bord après connexion (liens Catalogue, Mes parcours, Studio)

Les pages Catalogue, Mes parcours et Studio sont des placeholders pour les phases suivantes.

## Stack

- Next.js 14 (App Router), TypeScript, Tailwind CSS
- TanStack Query, React Hook Form, Zod
- JWT en localStorage, intercepteur API sur 401 → redirect login

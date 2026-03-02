# ClassMboa

Plateforme d'apprentissage en ligne pour les lycéens camerounais. Accès aux manuels, leçons, quiz, flashcards et suivi de progression, avec un panneau d'administration complet.

---

## Stack technique

| Couche | Technologie |
|---|---|
| Framework | Next.js 14 (App Router) |
| Langage | TypeScript |
| Styling | Tailwind CSS |
| Backend / BDD | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| State | Zustand |
| Charts | Recharts |
| Icons | Lucide React |
| Notifications | React Hot Toast |

---

## Prérequis

- Node.js 18+
- Un projet Supabase actif
- npm

---

## Installation

```bash
git clone <repo-url>
cd classmboa
npm install
```

Créer un fichier `.env.local` à la racine :

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-id>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

Lancer le serveur de développement :

```bash
npm run dev
```

L'app tourne sur [http://localhost:3000](http://localhost:3000).

---

## Structure du projet

```
app/
├── (auth)/              # Login, inscription
├── (dashboard)/         # Espace élève (protégé)
│   ├── dashboard/       # Accueil élève
│   ├── subjects/        # Matières
│   ├── textbooks/       # Manuels (lecture PDF)
│   ├── chapters/        # Chapitres
│   ├── lessons/         # Leçons
│   ├── quiz/            # Quiz interactifs
│   ├── flashcards/      # Flashcards
│   ├── exam/            # Entraînement examen
│   ├── favorites/       # Contenus favoris
│   ├── leaderboard/     # Classement
│   ├── stats/           # Statistiques personnelles
│   ├── objectives/      # Objectifs journaliers
│   ├── search/          # Recherche globale
│   ├── profile/         # Profil utilisateur
│   └── settings/        # Paramètres
└── admin/               # Panneau admin (protégé)
    ├── page.tsx          # Dashboard admin (stats)
    ├── classes/          # Gestion des classes
    ├── subjects/         # Gestion des matières
    ├── textbooks/        # Gestion des manuels + upload
    ├── chapters/         # Gestion des chapitres
    ├── lessons/          # Gestion des leçons
    ├── quizzes/          # Gestion des quiz
    └── users/            # Gestion des utilisateurs

components/
├── admin/               # Composants du panneau admin
│   ├── AdminSidebar.tsx
│   ├── TextbookManager.tsx
│   ├── ChapterManager.tsx
│   ├── LessonManager.tsx
│   ├── QuizManager.tsx
│   ├── SubjectManager.tsx
│   ├── ClassManager.tsx
│   └── AdminUserManager.tsx
└── ...                  # Composants partagés

lib/
└── supabase/            # Clients Supabase (server / client / middleware)
```

---

## Base de données (tables Supabase)

| Table | Description |
|---|---|
| `profiles` | Profils utilisateurs (nom, classe, série, rôle, premium) |
| `admins` | Liste des comptes admin |
| `classes` | Classes (6e, 5e, ..., Terminale) |
| `series` | Séries (A, C, D, ...) |
| `subjects` | Matières par classe/série |
| `textbooks` | Manuels (PDF, couverture, auteur, éditeur) |
| `chapters` | Chapitres par matière |
| `lessons` | Leçons par chapitre |
| `quizzes` | Quiz par matière/chapitre |
| `quiz_questions` | Questions de quiz (QCM) |
| `quiz_attempts` | Tentatives et scores des élèves |
| `flashcards` | Flashcards par matière/chapitre |
| `lesson_completions` | Suivi des leçons terminées |
| `lesson_notes` | Notes personnelles sur les leçons |
| `favorites` | Contenus mis en favoris |
| `student_progress` | Progression globale par matière |
| `study_sessions` | Sessions d'étude chronométrées |
| `daily_objectives` | Objectifs journaliers |
| `badges` | Badges disponibles |
| `user_badges` | Badges débloqués par utilisateur |
| `notifications` | Notifications in-app |

---

## Supabase Storage

| Bucket | Contenu | Public |
|---|---|---|
| `textbook-covers` | Images de couverture des manuels | Oui |
| `textbook-files` | Fichiers PDF des manuels | Oui |

---

## Panneau Admin

Accessible sur `/admin` (réservé aux comptes dans la table `admins`).

**Sidebar avec :**
- Dashboard (stats globales)
- Classes & Séries
- Matières
- Manuels (upload PDF + couverture)
- Chapitres
- Leçons
- Quiz
- Utilisateurs (CRUD complet)

**Gestion des utilisateurs :**
- Recherche par nom/email
- Filtre par rôle
- Promouvoir/rétrograder admin
- Activer/désactiver premium
- Bannir/débannir
- Suppression

---

## Scripts

```bash
npm run dev      # Serveur de développement
npm run build    # Build production
npm run start    # Démarrer en production
npm run lint     # Linter
```

---

## Déploiement

Compatible Vercel. Ajouter les 3 variables d'environnement dans les settings du projet Vercel :
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

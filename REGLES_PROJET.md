# REGLES_PROJET.md

> **Statut : validé par Aissatou le 28/11/2026.** Toute modification doit être validée par elle.
> Ce fichier définit les règles techniques du portfolio. L'IA doit le lire, avec `REGLES_DESIGN.md`, avant chaque session de travail et le respecter dans chaque modification.

---

## 1. Stack technique retenue

| Domaine | Technologie | Rôle |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Pages publiques, espace Admin, actions serveur |
| Style | Tailwind CSS | Mise en forme pilotée par les tokens de `REGLES_DESIGN.md` |
| Composants | shadcn/ui | Boutons, formulaires, tableaux, boîtes de dialogue |
| Icônes | lucide-react | Bibliothèque d'icônes unique |
| Traduction | Méthode intégrée à Next.js 16 (dictionnaires, sans paquet) | Version française (par défaut) et anglaise |
| Validation des données | Zod | Mêmes règles de validation côté formulaire et côté serveur |
| Formulaires | React Hook Form | Gestion des champs et des messages d'erreur |
| Lien formulaires ↔ validation | @hookform/resolvers | Relie React Hook Form aux schémas Zod (ajout validé le 28/11/2026) |
| Base de données | Supabase (PostgreSQL) | Stockage de tout le contenu du portfolio |
| Connexion à Supabase | @supabase/supabase-js + @supabase/ssr | Bibliothèques officielles pour lire / écrire dans Supabase depuis Next.js (ajout validé le 28/11/2026) |
| Authentification | Supabase Auth | Connexion sécurisée de l'unique administratrice |
| Stockage de fichiers | Supabase Storage | Photos, images de projets, CV en PDF |
| Versionnement | Git + GitHub | Historique du projet, lien avec Vercel |
| Hébergement | Vercel | Déploiement automatique à chaque envoi sur la branche `main` |
| Vidéos | YouTube ou Vimeo (lien intégré) | Les vidéos lourdes (ex. : Clip Birima) ne sont pas stockées dans Supabase |

On utilise uniquement les offres gratuites. Aucune autre bibliothèque ne doit être ajoutée sans validation.

## 2. Structure des dossiers

```
portfolio/
├── REGLES_DESIGN.md        Règles de design (obligatoire)
├── REGLES_PROJET.md        Ce fichier (obligatoire)
├── CADRAGE.md              Document de cadrage
├── README.md               Documentation du projet
├── .env.local              Clés secrètes en local (JAMAIS envoyé sur GitHub)
├── .env.example            Liste des variables nécessaires, sans les valeurs
├── docs/                   Journal de prompts, rapport de sécurité, rapport Lighthouse
├── supabase/
│   └── migrations/         Scripts SQL de création des tables et des règles RLS
├── public/                 Fichiers statiques (favicon)
└── src/
    ├── app/
    │   ├── (fr)/           Site public en français (/ et /projets/...) : langue par défaut
    │   │   ├── page.tsx                Page d'accueil (toutes les sections)
    │   │   ├── projets/[slug]/page.tsx Page détail d'un projet (étude de cas)
    │   │   └── not-found.tsx           Page 404 personnalisée
    │   ├── en/             Site public en anglais (/en et /en/projets/...), mêmes composants
    │   ├── global-not-found.tsx        Page 404 des adresses inconnues (FR + EN)
    │   └── admin/          Espace Admin (protégé, en français)
    │       ├── login/      Page de connexion
    │       └── (modules)/  profil, a-propos, competences, projets, experiences,
    │                       contact, cv, apparence, seo, messages, securite
    ├── components/
    │   ├── ui/             Composants shadcn/ui
    │   ├── site/           Composants du site public (Hero, CarteProjet…)
    │   └── admin/          Composants de l'Admin (MenuLateral, FormulaireProjet…)
    ├── lib/
    │   ├── supabase/       Connexion à Supabase (client navigateur et client serveur)
    │   ├── validations/    Schémas Zod
    │   ├── i18n/           Langues : fr.ts et en.ts (textes fixes de l'interface), locales.ts (adresses)
    │   └── utils.ts        Fonctions utilitaires
    └── proxy.ts            Protection des routes /admin (Next.js 16 : remplace middleware.ts)
```

## 3. Conventions de code

- **Langue du code** : noms de variables et de fonctions en anglais (convention standard) ; noms des tables de la base en français, comme dans le brief (`profil`, `projets`…).
- **Langue des commentaires** : français, courts, uniquement quand ils expliquent un « pourquoi ».
- **Fichiers de composants** : PascalCase (`CarteProjet.tsx`, `MenuLateral.tsx`).
- **Autres fichiers et dossiers** : kebab-case (`a-propos`, `format-date.ts`).
- **Colonnes de la base** : snake_case (`titre_fr`, `ordre_affichage`).
- **Composants** : un composant par fichier ; composants serveur par défaut, `"use client"` seulement si nécessaire (formulaires, interactions).
- **Couleurs et polices** : uniquement via les tokens Tailwind définis à partir de `REGLES_DESIGN.md`, jamais de code couleur écrit directement dans un composant.
- **Commits** : un commit après chaque étape validée, message clair en français au format `type: description`, par exemple :
  - `feat: ajout de la section Hero`
  - `fix: correction du contraste du bouton secondaire`
  - `docs: mise à jour du README`

## 4. Règles de sécurité

- **Aucun secret dans le code ni dans un prompt** : les clés Supabase sont dans `.env.local` (en local) et dans les réglages de Vercel (en ligne). `.env.local` est listé dans `.gitignore`.
- **Clé publique vs clé secrète** : seule la clé publique (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, nouveau nom de l'ancienne « anon key ») est utilisée. La clé `service_role` ne doit jamais apparaître dans le code du navigateur ni sur GitHub.
- **Accès Admin protégé** :
  - **adresse personnalisée** (validée le 04/12/2026) : l'Admin n'est servi qu'à l'adresse de la variable `ADMIN_PATH` (jamais écrite dans le code ni dans `robots.txt`) ; `/admin` répond 404 ; tous les liens et redirections de l'Admin passent par `adminHref()` (serveur) ou `useAdminHref()` (navigateur) ;
  - **4 échecs de connexion → 5 minutes de blocage** pour l'appareil concerné (empreinte SHA-256 de l'IP, table `tentatives_connexion` sans accès direct, fonctions SQL `connexion_bloquee`, `enregistrer_echec_connexion`, `reinitialiser_tentatives_connexion` — cette dernière réservée à l'admin connectée) ;
  - toutes les pages de l'Admin (sauf la connexion) redirigent vers la page de connexion si l'utilisatrice n'est pas connectée ;
  - chaque action serveur de l'Admin vérifie à nouveau que l'utilisatrice est connectée avant d'agir ;
  - un seul compte administrateur, créé manuellement dans Supabase ; l'inscription publique est désactivée.
- **Règles RLS (Row Level Security) activées sur toutes les tables** :
  - lecture publique uniquement du contenu publié ;
  - écriture (création, modification, suppression) réservée à l'administratrice connectée ;
  - table `messages` : le public peut seulement en créer un (formulaire de contact), jamais les lire.
- **Validation des saisies** : chaque formulaire est validé avec le même schéma Zod côté formulaire **et** côté serveur ; les textes sont nettoyés pour empêcher l'injection de code.
- **Envoi de fichiers** :
  - images : JPG, PNG ou WebP uniquement, 2 Mo maximum avant optimisation ;
  - CV : PDF uniquement, 4 Mo maximum (limite d'envoi de Vercel : 4,5 Mo par requête) ;
  - le type est vérifié côté serveur, pas seulement d'après l'extension.
- **Formulaire de contact protégé contre le spam** : champ piège invisible (« honeypot »). Une limite d'envois par adresse pourra être ajoutée si du spam apparaît (option écartée au module Messages, voir rapport de sécurité).
- **Maintenance, CV et visiteurs** (validés par Aissatou le 01/12/2026, migration `20261201120000_maintenance_cv_visites.sql`) :
  - table `maintenance` (une ligne) : lecture publique, modification admin uniquement ; quand elle est active, les pages publiques FR / EN affichent la page de maintenance avec `noindex`, l'Admin reste accessible ; en cas d'erreur de lecture, le site s'affiche normalement ;
  - colonne `profil.cv_actif` : masque le bouton du CV sans supprimer le fichier ; le CV s'ouvre dans un nouvel onglet et est enregistré sous le nom lisible `CV-Prenom-NOM.pdf` ;
  - table `visites` : le public peut seulement **ajouter** une visite du jour (`visiteur`, `page`), jamais lire, modifier ni supprimer ; statistiques lues par la fonction `statistiques_visites()` (sécurité de l'appelant, réservée à l'admin) ; aucune IP, aucun cookie ; admin connectée, robots et développement local non comptés.
- **Ressources, certifications et badge** (validés par Aissatou le 02/12/2026, migration `20261202120000_ressources_certifications_badge.sql`) :
  - table `ressources` et bucket **privé** `ressources` (50 Mo, PDF / Word / PowerPoint / Excel / images) : lecture et écriture réservées à l'admin ; envoi direct navigateur → stockage avec la session admin ; ouverture uniquement par un lien temporaire (5 min) via `/admin/ressources/[id]/ouvrir` ; rien n'est affiché sur le site public ;
  - table `certifications` (lecture publique limitée aux certifications **affichées**) et bucket **privé** `attestations` (PDF / JPG / PNG / WebP, 4 Mo, contenu vérifié par signature) ; une attestation n'est ouvrable par un visiteur (lien temporaire de 2 min via `/attestations/[id]`) que si la certification est affichée **et** l'attestation rendue consultable (désactivé par défaut) ;
  - colonne `profil.statut` (aucun, en poste, en stage, disponible, freelance) : pastille FR / EN dans le Hero.
- **Notification des messages sur Gmail** (service Resend, validé par Aissatou le 30/11/2026) :
  - la clé `RESEND_API_KEY` est secrète : `.env.local` et Vercel (type « Secret ») uniquement, jamais de préfixe `NEXT_PUBLIC_` ;
  - l'e-mail part seulement après l'enregistrement du message, et jamais pour un robot (champ piège rempli) ;
  - le texte du visiteur est échappé avant d'être mis dans l'e-mail ; « Répondre » écrit directement au visiteur ;
  - si l'envoi échoue, le message reste enregistré dans l'Admin et le visiteur voit le message de réussite.
- **En-têtes de sécurité HTTP** sur toutes les pages (`next.config.ts`) : CSP légère (`frame-ancestors`, `object-src`, `base-uri`, `form-action`), `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
- **Messages d'erreur** : simples et compréhensibles pour l'utilisatrice, sans aucune information technique (pas de message brut de la base, pas de nom de table).

## 5. Règles de gestion du contenu

- **Tout contenu visible sur le site est modifiable depuis l'Admin**, sans toucher au code. Seuls les textes fixes de l'interface (ex. : « Voir mes projets ») sont dans `src/lib/i18n/fr.ts` et `src/lib/i18n/en.ts` (mêmes clés, vérifiées par TypeScript).
- **Bilingue** : chaque texte saisi dans l'Admin possède une version française et une version anglaise (colonnes `_fr` et `_en`). Si la version anglaise est vide, le site affiche la version française.
- **Tables prévues** (détail validé à l'étape 8) :

| Table | Contenu principal |
|---|---|
| `profil` | Nom, titre, accroche, photo, texte « à propos », e-mail, WhatsApp, URL du CV |
| `competences` | Nom, catégorie, niveau, icône, ordre d'affichage |
| `projets` | Titre, slug, domaine, description courte, étude de cas (contexte, rôle, démarche, outils, résultats), images, lien vidéo, liens démo et fichier, statut publié/masqué, **mis en avant (phare)**, ordre |
| `experiences` | Intitulé, organisation, dates, description, type (expérience ou formation) |
| `liens_sociaux` | Réseau, URL, ordre |
| `messages` | Nom, e-mail, message, date, statut lu/non lu |
| `apparence` | Couleur principale (parmi les 3 autorisées), polices (parmi celles autorisées), mode sombre par défaut |
| `seo` | Titre du site, description, image de partage (en FR et EN) |

- **Règles minimales** :
  - seule l'administratrice connectée peut créer, modifier ou supprimer du contenu ;
  - le public ne voit que ce qui est publié ; un projet masqué n'apparaît jamais sur le site public ;
  - les projets « phares » sont choisis dans l'Admin (pas dans le code) et s'affichent en premier ;
  - l'ordre d'affichage (compétences, projets, liens) se règle depuis l'Admin ;
  - toute suppression demande une confirmation ;
  - les champs obligatoires sont validés côté formulaire et côté serveur ;
  - après chaque action dans l'Admin, un message de succès ou d'erreur s'affiche.

## 6. Méthode de travail avec l'IA

- **Un prompt = une tâche.** La demande « fais-moi tout le portfolio » est interdite.
- Chaque prompt suit la structure : contexte → règles à lire → objectif → contraintes → critères d'acceptation → interdits.
- À la fin de chaque tâche, l'IA explique ce qu'elle a changé, comment, pourquoi, et comment le tester.
- Rien n'est accepté sans vérification : lecture, test en local, puis commit.
- Les prompts marquants et les échecs sont notés dans le journal de prompts.

## 7. Interdits

L'IA n'a PAS le droit de :

- modifier un autre module ou un autre fichier que ceux concernés par la tâche demandée ;
- supprimer des données, des fichiers ou du code sans confirmation explicite ;
- écrire un secret (mot de passe, clé d'API) dans le code, dans un commit ou dans un prompt ;
- désactiver les règles RLS ou la protection des routes `/admin` ;
- ajouter une bibliothèque qui n'est pas dans la section 1 sans validation ;
- mettre du contenu visible en dur dans le code au lieu de le lire dans la base ou dans les fichiers de traduction ;
- ignorer `REGLES_DESIGN.md` ;
- pousser du code sur GitHub sans qu'il ait été testé et validé ;
- modifier ce fichier sans validation d'Aissatou.

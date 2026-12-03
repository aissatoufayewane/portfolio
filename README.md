# Aissatou FAYE · Portfolio

Portfolio bilingue (français / anglais) d'**Aissatou FAYE**, référente digitale : gestion de projet, design UI/UX,
création web et audiovisuelle.

**Site en ligne : https://aissatoufaye.vercel.app** (version anglaise : https://aissatoufaye.vercel.app/en)

Projet réalisé dans le cadre de la formation Référent digital de l'Orange Digital Center (ODC), en *vibe coding* avec Claude.
Tout ce qui s'affiche sur le site se modifie depuis un **espace d'administration sécurisé**, sans toucher au code.

---

## Fonctionnalités

### Site public

- **Page d'accueil** en 6 sections : Hero, À propos, Compétences, Projets, Parcours (expériences et formations), Contact.
- **Études de cas** pour chaque projet (`/projets/…`) : contexte, rôle, démarche, livrables, galerie ou vidéo, projet précédent / suivant.
- **Bilingue** : français à la racine (`/`), anglais sous `/en` ; le bouton FR / EN garde la même page.
- **Mode clair / sombre**, mémorisé pour chaque visiteur.
- **Formulaire de contact** protégé (validation dans le navigateur et sur le serveur, champ piège anti-robots).
- **CV** (PDF) ouvert dans un nouvel onglet, téléchargeable depuis le lecteur PDF.
- **Galerie des projets en diaporama** (glisser du doigt, flèches, points, clavier).
- **Page de maintenance** personnalisable, affichée à la place du site quand elle est activée dans l'Admin.
- **Compteur de visites anonyme** (aucun cookie, aucune adresse IP).
- **Badge de disponibilité** dans le Hero (en poste, en stage, disponible, disponible en freelance).
- **Section Certifications** (affichée seulement si des certifications sont sélectionnées), avec lien de vérification et attestation si elle est rendue consultable.
- **SEO** : titre et description par page, image de partage, plan du site (`/sitemap.xml`), `robots.txt`, balises `hreflang`.
- **Accessibilité** : navigation au clavier, lien « Aller au contenu », textes alternatifs, contrastes, animations réduites si demandé.

### Espace d'administration (adresse personnalisée)

Accès réservé à l'administratrice (connexion par e-mail et mot de passe, rôle `admin`). Un tableau de bord et 14 modules :

| Module | Ce qu'il permet de modifier |
|---|---|
| Tableau de bord | Chiffres clés, **visiteurs** (aujourd'hui, 7 jours, 30 jours, total, graphique), **interrupteur rapide de maintenance**, derniers messages |
| Profil et Hero | Nom, titre, accroche, présentation, photo, **badge de disponibilité** |
| À propos | Texte de présentation, centres d'intérêt, langues |
| Compétences | Catégories et compétences, niveaux, ordre d'affichage |
| Projets | Fiches projets, études de cas, étapes, galerie, publication / masquage, projets phares |
| Expériences et formations | Frise du parcours |
| Contact et réseaux | E-mail, WhatsApp, réseaux sociaux |
| CV | Envoi, remplacement, **activation / désactivation** (sans supprimer le fichier) ou suppression du CV en PDF |
| Certifications | Intitulé, organisme, date d'obtention, lien de vérification, attestation (privée ou consultable), affichage sur le portfolio, ordre |
| Mes ressources (privé) | Supports de cours et documents (50 Mo), liens externes (YouTube, articles, tutoriels, formations), classés par module, thématique et compétence ; **tableau triable** (titre, type, date), recherche et filtres (cartes sur mobile) |
| Apparence | Couleur principale, polices, thème par défaut (parmi des choix validés) |
| SEO | Titre et description du site, image de partage, avec aperçus Google et réseaux sociaux |
| Maintenance | Activation, titre et message (FR / EN), date de retour, aperçu en direct |
| Messages | Lecture, réponse et suppression des messages du formulaire |
| Sécurité | Changement du mot de passe, déconnexion de tous les appareils |

Chaque texte existe en français et en anglais ; si la version anglaise est vide, le site affiche le français.

---

## Technologies

| Outil | Rôle |
|---|---|
| [Next.js 16](https://nextjs.org) (App Router, Cache Components) | Framework du site : pages préparées à l'avance, actions serveur, mise en cache |
| React 19 + TypeScript | Interface et vérification des types |
| Tailwind CSS 4 + shadcn/ui | Mise en forme, à partir des règles de `REGLES_DESIGN.md` |
| lucide-react | Icônes |
| [Supabase](https://supabase.com) | Base de données PostgreSQL, authentification, stockage des fichiers, règles de sécurité RLS |
| Zod + React Hook Form | Validation des formulaires (même schéma dans le navigateur et sur le serveur) |
| [Vercel](https://vercel.com) | Hébergement et mise en ligne automatique à chaque envoi sur GitHub |

La traduction utilise la méthode intégrée à Next.js 16 (deux dictionnaires), sans bibliothèque supplémentaire.

---

## Organisation des fichiers

```text
├── CADRAGE.md, REGLES_DESIGN.md, REGLES_PROJET.md   Documents de cadrage et règles du projet
├── docs/                    Rapports (sécurité, Lighthouse, tests en production), journal des prompts, schéma de la base
├── supabase/                Scripts SQL : schéma + RLS, contenu de départ, attribution du rôle admin
└── src/
    ├── app/
    │   ├── (fr)/            Site en français (/ et /projets/…)
    │   ├── en/              Site en anglais (/en et /en/projets/…)
    │   ├── admin/           Espace d'administration (connexion + tableau de bord + 14 modules)
    │   ├── sitemap.ts, robots.ts, global-not-found.tsx
    ├── components/          Composants du site (site/), de l'Admin (admin/) et d'interface (ui/)
    ├── lib/
    │   ├── actions/         Actions serveur (formulaire de contact, modules de l'Admin)
    │   ├── data/            Lecture des données (site : mise en cache ; Admin : en direct)
    │   ├── i18n/            Dictionnaires fr.ts et en.ts
    │   ├── supabase/        Connexion à Supabase
    │   └── validations/     Schémas Zod
    └── proxy.ts             Protection de l'Admin, servi à l'adresse personnalisée ADMIN_PATH (/admin → 404)
```

Le détail des conventions est dans [`REGLES_PROJET.md`](REGLES_PROJET.md) ; le design dans [`REGLES_DESIGN.md`](REGLES_DESIGN.md).

---

## Installation en local

Prérequis : Node.js, un compte Supabase.

1. **Récupérer le projet et installer les dépendances**

   ```bash
   git clone https://github.com/aissatoufayewane/portfolio.git
   cd portfolio
   npm install
   ```

2. **Créer la base Supabase** : dans Supabase → SQL Editor, exécuter dans l'ordre :
   - `supabase/migrations/20261128120000_schema_initial.sql` (14 tables, règles RLS, stockage) ;
   - `supabase/seed.sql` (contenu de départ) ;
   - `supabase/migrations/20261201120000_maintenance_cv_visites.sql` (maintenance, CV désactivable, compteur de visites) ;
   - `supabase/migrations/20261202120000_ressources_certifications_badge.sql` (ressources privées, certifications, badge).

3. **Variables d'environnement** : copier `.env.example` en `.env.local` et renseigner l'adresse et la clé **publique** du projet
   Supabase (Project Settings → API Keys). La clé secrète (`service_role`) n'est jamais utilisée.

4. **Compte administrateur** : créer le compte dans Supabase → Authentication → Users, puis lui donner le rôle `admin` avec
   `supabase/donner-role-admin.sql` (remplacer l'e-mail). Désactiver les inscriptions publiques (« Allow new users to sign up »).

5. **Lancer le site**

   ```bash
   npm run dev     # site sur http://localhost:3000, Admin sur http://localhost:3000/<ADMIN_PATH> (ou /admin si ADMIN_PATH est vide)
   npm run lint    # vérification du code
   npm run build   # construction de la version de production
   ```

---

## Déploiement

- Le dépôt GitHub est relié à **Vercel** : chaque envoi sur la branche `main` construit et met en ligne le site automatiquement.
- Dans Vercel, deux variables (type « Configuration ») : `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
  L'adresse du site est détectée automatiquement (variable facultative `NEXT_PUBLIC_SITE_URL`).
- Facultatif, notification sur Gmail à chaque message de contact (service [Resend](https://resend.com)) : `RESEND_API_KEY`
  (type « Secret », sans préfixe `NEXT_PUBLIC_`) et `CONTACT_NOTIFY_EMAIL` (adresse du compte Resend). Sans elles, les messages
  restent visibles dans l'Admin, rubrique Messages.
- Dans Supabase → Authentication → URL Configuration : *Site URL* = adresse du site, *Redirect URLs* = adresse du site et `http://localhost:3000`.

Détails et vérifications : [`docs/rapport-tests-production.md`](docs/rapport-tests-production.md).

### Render (hébergement de secours, validé le 03/12/2026)

- Le site tourne aussi sur **Render** (Web Service Node.js, `https://portfolio-aissatou-faye.onrender.com`), configuré par [`render.yaml`](render.yaml) : `npm ci && npm run build`, puis `npm run start`. Aucune valeur secrète dans le fichier : les 5 variables se saisissent dans le tableau de bord Render.
- `NEXT_PUBLIC_SITE_URL` doit contenir la **même adresse principale** sur Vercel et sur Render (sinon Google voit deux sites identiques).
- Offre gratuite : mise en veille après 15 minutes sans visite. Vercel reste l'hébergement principal.
- Détails : [`docs/migration-render.md`](docs/migration-render.md) et [`docs/rapport-migration-render.md`](docs/rapport-migration-render.md).

### Sauvegarde et restauration

- Sauvegarde Supabase (lecture seule, toutes les tables et tous les fichiers) : `node scripts/sauvegarde-supabase.mjs "<dossier>"` — à ranger hors de GitHub.
- Restauration vers un **nouveau** projet Supabase (la production est refusée par le script) : [`docs/restauration.md`](docs/restauration.md).
- Configuration complète et variables : [`docs/configuration-et-sauvegarde.md`](docs/configuration-et-sauvegarde.md).
- Point de référence Git : tag `sauvegarde-avant-render-2026-12-03`.

---

## Sécurité, performance et tests

| Domaine | Résultat | Rapport |
|---|---|---|
| Sécurité | **133 tests réussis sur 133** : règles RLS, accès Admin (4 verrous, adresse personnalisée, blocage après 4 échecs de connexion), envoi de fichiers (contenu vérifié), injection de code, secrets (historique GitHub et navigateur), dépendances (`npm audit` : 0 faille), en-têtes HTTP, audit Supabase | [`docs/rapport-securite.md`](docs/rapport-securite.md) |
| Performance et qualité (Lighthouse) | Performance **94 à 100**, Accessibilité, Bonnes pratiques et SEO **100**, sur mobile et ordinateur | [`docs/rapport-lighthouse.md`](docs/rapport-lighthouse.md) |
| Tests en production | **25 tests réussis sur 25** : 196 liens, 4 tailles d'écran, clavier, Admin en ligne, CV, vrai téléphone | [`docs/rapport-tests-production.md`](docs/rapport-tests-production.md) |

Les limites connues (double authentification non activée, protection contre les mots de passe ayant fuité réservée à l'offre
payante de Supabase…) sont décrites honnêtement dans le rapport de sécurité.

---

## Documents du projet

| Document | Contenu |
|---|---|
| [`CADRAGE.md`](CADRAGE.md) | Objectifs, public, contenus, structure des études de cas |
| [`REGLES_DESIGN.md`](REGLES_DESIGN.md) | Couleurs, typographie, composants, accessibilité |
| [`REGLES_PROJET.md`](REGLES_PROJET.md) | Technologies, organisation, conventions, règles de sécurité |
| [`docs/schema-base-de-donnees.md`](docs/schema-base-de-donnees.md) | Les 14 tables de la base et leurs règles |
| [`docs/journal-prompts.md`](docs/journal-prompts.md) | Méthode, 10 meilleurs prompts, 5 échecs et leçons |
| [`docs/rapport-securite.md`](docs/rapport-securite.md) | Rapport de sécurité |
| [`docs/rapport-lighthouse.md`](docs/rapport-lighthouse.md) | Rapport Lighthouse (rapports complets dans `docs/lighthouse/`) |
| [`docs/rapport-tests-production.md`](docs/rapport-tests-production.md) | Déploiement et tests en production |

---

## Méthode

Projet construit en *vibe coding* avec **Claude** (Claude Code), étape par étape : chaque prompt et chaque fichier de règles
(`.md`) a été proposé, discuté puis **validé par moi avant d'être lancé**, et chaque étape a été expliquée, testée puis enregistrée
sur GitHub. Aucun mot de passe ni aucune clé secrète n'a jamais été transmis à l'IA ni écrit dans le code.

---

**Aissatou FAYE** · Référente digitale · [LinkedIn](https://www.linkedin.com/in/aissatou-faye-341708b8/)

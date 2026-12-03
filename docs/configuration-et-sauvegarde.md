# Configuration du projet et sauvegarde

> Document créé le 03/12/2026, avant la migration vers Render (phase 2 de la mission « Backup, restauration et migration »).
> Il liste tout ce qu'il faut pour reconstruire le projet. **Aucune valeur secrète n'y figure** : seulement les noms et l'endroit où retrouver chaque valeur.

## 1. Point de référence

| Élément | Valeur |
|---|---|
| Dépôt GitHub | `aissatoufayewane/portfolio` |
| Commit de référence | `71bf3c23ef2515752c750693b3aed17c6b75986b` (en ligne sur Vercel le 03/12/2026) |
| Tag | `sauvegarde-avant-render-2026-12-03` |
| Branche principale | `main` (inchangée pendant la migration) |
| Branche de migration | `migration-render` |

## 2. Variables d'environnement

Les noms sont listés dans `.env.example` (sans valeurs). Les valeurs sont dans `.env.local` (ordinateur, jamais sur GitHub) et dans les réglages de l'hébergeur.

| Variable | Rôle | Secrète ? | Où retrouver la valeur |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Adresse du projet Supabase | Non (publique par nature) | Supabase → Project Settings → Data API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clé **publique** Supabase (la sécurité repose sur la RLS) | Non | Supabase → Project Settings → API Keys → *Publishable key* |
| `NEXT_PUBLIC_SITE_URL` | Adresse publique du site (plan du site, robots.txt, partage) | Non | Facultative sur Vercel ; **obligatoire hors Vercel** |
| `RESEND_API_KEY` | Envoi de la notification Gmail des messages | **Oui** | resend.com → API Keys (recréer une clé si elle est perdue) |
| `ADMIN_PATH` | Adresse personnalisée de l'Admin (ajoutée le 04/12/2026) ; `/admin` répond alors 404 | **À garder pour soi** | Choisie par l'administratrice : la noter dans un gestionnaire de mots de passe ; la même sur chaque hébergeur |
| `CONTACT_NOTIFY_EMAIL` | Adresse qui reçoit les notifications | Non (mais personnelle) | Adresse du compte Resend |

Règles :

- Les variables `NEXT_PUBLIC_…` sont intégrées au site **au moment de la construction** : après un changement, il faut reconstruire (redéployer).
- La clé `service_role` de Supabase n'est **jamais** utilisée.
- Conseil : garder une copie des valeurs dans un gestionnaire de mots de passe (pas dans un fichier texte ni sur GitHub).

## 3. Réglages des services (hors du code)

**Vercel** (projet `aissatoufaye`, adresse `https://aissatoufaye.vercel.app`) :

- 4 variables : les deux `NEXT_PUBLIC_SUPABASE_…` (type « Configuration »), `RESEND_API_KEY` (type « Secret », Production) et `CONTACT_NOTIFY_EMAIL` (Production) ;
- branche de production : `main` (chaque envoi sur `main` met le site à jour) ;
- aucun fichier `vercel.json` : réglages par défaut de Next.js.

**Supabase** :

- *Authentication → Sign In / Providers* : inscriptions publiques **désactivées**, mots de passe de **12 caractères minimum** ;
- *Authentication → URL Configuration* : *Site URL* = adresse du site ; *Redirect URLs* = adresse du site et `http://localhost:3000` ;
- compte administrateur unique, avec le rôle `admin` dans `app_metadata` (script `supabase/donner-role-admin.sql`).

**Resend** : compte créé avec l'adresse qui reçoit les notifications (sans nom de domaine, Resend n'envoie qu'à cette adresse).

## 4. Base de données Supabase

**Structure** (dans Git, dossier `supabase/`) — à exécuter dans cet ordre sur un projet vide :

1. `migrations/20261128120000_schema_initial.sql` : 14 tables, fonctions `is_admin()` et `maj_modifie_le()`, règles RLS, buckets `medias` et `documents` ;
2. `seed.sql` : contenu de départ (facultatif si l'on restaure la sauvegarde des données) ;
3. `migrations/20261201120000_maintenance_cv_visites.sql` : tables `maintenance` et `visites`, fonction `statistiques_visites()`, colonne `profil.cv_actif` ;
4. `migrations/20261202120000_ressources_certifications_badge.sql` : tables `ressources` et `certifications`, buckets privés `ressources` et `attestations`, colonne `profil.statut`, section « certifications ».

**18 tables** : profil, apparence, seo, sections, centres_interet, langues, categories_competences, competences, projets, projet_etapes, projet_images, experiences, liens_sociaux, messages, maintenance, visites, ressources, certifications.

**4 espaces de stockage** : `medias` et `documents` (publics), `ressources` et `attestations` (privés).

## 5. Sauvegarde des données et des fichiers

**Outil** : `scripts/sauvegarde-supabase.mjs` (lecture seule, connexion avec le compte administrateur tapée dans le terminal) :

```
node scripts/sauvegarde-supabase.mjs "<dossier de destination>"
```

Il produit un dossier `supabase-AAAA-MM-JJ_HHhMM` contenant :

- `tables/` : un fichier JSON par table (toutes les lignes, y compris messages, visites, ressources et certifications) ;
- `fichiers/<bucket>/` : tous les fichiers des 4 espaces de stockage, privés compris ;
- `manifeste.json` : date, commit Git, nombre de lignes et de fichiers, empreinte SHA-256 de chaque élément, erreurs éventuelles.

**Emplacement** : `OneDrive\Documents\Mes VEILLES\VIBE CODING\Portfolio\Sauvegardes\` (copie aussi conservée dans OneDrive). **Jamais sur GitHub** : la sauvegarde contient des données personnelles (messages, adresses e-mail).

### Sauvegarde du 03/12/2026 (avant migration)

Dossier `supabase-2026-12-03_18h43`, réalisée sur le commit `71bf3c2`, **aucune erreur**, vérifiée (empreintes et présence de tous les fichiers utilisés par le site).

| Contenu | Quantité |
|---|---|
| Tables | 18 (profil 1, apparence 1, seo 1, sections 6, centres_interet 5, langues 2, categories_competences 6, competences 27, projets 8, projet_etapes 12, projet_images 9, experiences 7, liens_sociaux 2, messages 4, maintenance 1, visites 7, ressources 0, certifications 0) |
| Fichiers | 14 (medias : 13 fichiers, 10,37 Mo ; documents : 1 fichier, 0,15 Mo ; ressources et attestations : vides) |
| Taille totale | 10,6 Mo |

## 6. Ce qui n'est pas dans la sauvegarde (et comment le reconstituer)

| Élément | Raison | Reconstitution |
|---|---|---|
| Compte administrateur (Supabase Auth) et son mot de passe | Non lisible avec la clé publique, et ne doit pas être copié | Recréer le compte dans Supabase → Authentication → Users, puis `supabase/donner-role-admin.sql` |
| Valeurs des variables secrètes | Ne doivent jamais être copiées dans un fichier partagé | `.env.local` sur l'ordinateur, tableaux de bord Supabase et Resend (section 2) |
| Réglages des tableaux de bord (Vercel, Supabase Auth, Resend) | Pas d'export possible | Documentés en section 3 |
| Historique des déploiements Vercel | Propre à Vercel | Non nécessaire : le code de chaque version est dans Git |

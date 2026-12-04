# Rapport technique : sauvegarde, restauration et migration vers Render

> Mission réalisée du 03/12/2026 avec Claude Code, en 7 phases validées une à une par Aissatou.
> Documents liés : [`configuration-et-sauvegarde.md`](configuration-et-sauvegarde.md) · [`restauration.md`](restauration.md) · [`migration-render.md`](migration-render.md).

## 1. État initial du projet

| Élément | Constat (audit, phase 1) |
|---|---|
| Application | Full-stack **Next.js 16.4.6** (App Router, TypeScript), React 19 : site FR/EN, Admin (tableau de bord + 14 modules), proxy de protection `/admin`, 20 fichiers d'actions serveur, 3 routes API |
| Hébergement | **Vercel** (projet `aissatoufaye`, `https://aissatoufaye.vercel.app`), déploiement automatique de `main`, fonctions serverless gérées par Vercel, aucun `vercel.json` |
| Données | **Supabase** : 18 tables avec RLS, 3 fonctions SQL, 4 espaces de stockage (2 publics, 2 privés), authentification de l'administratrice |
| Services | Resend (notification Gmail des messages), GitHub (`aissatoufayewane/portfolio`) |
| Git | Branche `main` seule, propre et synchronisée avec GitHub (commit `71bf3c2`, 53 commits), aucun tag ; `.env.local` jamais envoyé sur GitHub |
| Risque principal | Structure de la base dans Git, mais **contenu et fichiers Supabase non sauvegardés** (pas de sauvegarde téléchargeable en offre gratuite) |
| Dépendance à Vercel | Une seule : la variable `VERCEL_PROJECT_PRODUCTION_URL` (adresse du site) |

## 2. Opérations de sauvegarde réalisées (phase 2)

1. **Point de retour Git** : tag annoté `sauvegarde-avant-render-2026-12-03` sur `71bf3c2` (version en ligne sur Vercel) et branche de travail `migration-render`, tous deux envoyés sur GitHub et vérifiés (`git ls-remote`). `main` jamais modifiée.
2. **Configuration** : variables documentées (noms, rôle, où retrouver les valeurs), réglages Vercel, Supabase Auth et Resend, ordre des migrations SQL. Aucune valeur secrète écrite.
3. **Supabase** : script `scripts/sauvegarde-supabase.mjs` (lecture seule, connexion administratrice tapée dans le terminal), exécuté le 03/12/2026 à 18 h 43 : **18 tables et 14 fichiers (10,6 Mo), aucune erreur**, puis vérification des empreintes SHA-256 (0 écart) et de la présence de tous les fichiers utilisés par le site.

## 3. Éléments sauvegardés

| Élément | Emplacement |
|---|---|
| Code source et historique | GitHub : tag `sauvegarde-avant-render-2026-12-03`, branches `main` et `migration-render` |
| Structure de la base (tables, RLS, fonctions, buckets) | Dépôt : `supabase/migrations/` (3 fichiers) + `seed.sql` + `donner-role-admin.sql` |
| Contenu des 18 tables (JSON) et fichiers des 4 buckets | `OneDrive\Documents\Mes VEILLES\VIBE CODING\Portfolio\Sauvegardes\supabase-2026-12-03_18h43` (avec `manifeste.json`) — hors GitHub (données personnelles) |
| Configuration | `docs/configuration-et-sauvegarde.md`, `.env.example`, `render.yaml` |

**Non sauvegardés (volontairement)** : compte administrateur et mot de passe (à recréer), valeurs secrètes (`.env.local` et tableaux de bord), réglages des tableaux de bord (documentés).

## 4. Méthodes de restauration (phase 3)

Procédure complète : [`restauration.md`](restauration.md). En résumé :

- **Site cassé après une mise à jour** : retour au déploiement précédent chez l'hébergeur (Vercel *Instant Rollback*, Render *Rollback*), puis `git revert` ; jamais de `reset --hard` ni de `push --force` sur `main`.
- **Dossier perdu** : `git clone`, puis `git switch -c restauration sauvegarde-avant-render-2026-12-03`, `npm ci`, `.env.local` à partir de `.env.example`.
- **Base perdue** : nouveau projet Supabase → 3 migrations → compte administrateur → `scripts/restauration-supabase.mjs sql` (fichier SQL des données, adresses des fichiers réécrites) → `… fichiers` (renvoi des fichiers).
- **Protections du script** : refus du projet de production, refus d'une adresse non Supabase, arrêt automatique du SQL si le projet contient déjà un profil, transaction unique.
- **Statut** : script vérifié sans base ; **test réel sur un projet séparé reporté** (procédure §9 prête, dossier `C:\dev\portfolio-test-restauration` préparé).

## 5. Adaptations effectuées pour Render (phases 4 et 5)

| Fichier | Adaptation |
|---|---|
| `render.yaml` | Web Service Node, Frankfurt, `npm ci && npm run build`, `npm run start`, contrôle de santé `/`, une instance, 5 variables déclarées sans valeur (`sync: false`) |
| `src/lib/site-url.ts` | Repli sur `RENDER_EXTERNAL_URL` si `NEXT_PUBLIC_SITE_URL` est vide |
| `package.json` | `engines.node: 24.x` |
| `src/lib/email/notify-contact.ts` | Variables Resend nettoyées des espaces ; journal d'erreur détaillé sans jamais écrire la clé |
| `.env.example`, `src/lib/supabase/env.ts` | Explications (adresse principale) et message d'erreur |

Aucune modification d'architecture ni de la base de données.

## 6. Configurations de déploiement

| Réglage | Vercel (inchangé) | Render (nouveau) |
|---|---|---|
| Service | Projet `aissatoufaye` | Web Service `portfolio-aissatou-faye` (Blueprint `portfolio`) |
| Adresse | `https://aissatoufaye.vercel.app` | `https://portfolio-aissatou-faye.onrender.com` |
| Branche déployée | `main` | `migration-render` pendant le test, puis **`main`** depuis le 04/12/2026 |
| Offre | Hobby | **Free** (0,1 CPU, 512 Mo, mise en veille après 15 min) |
| Région | Par défaut | Frankfurt |
| Variables | Supabase (2), Resend (2) | Supabase (2), Resend (2), `NEXT_PUBLIC_SITE_URL` = `https://aissatoufaye.vercel.app` (adresse principale) |
| Supabase Auth | Adresse autorisée | Adresse Render **ajoutée** aux *Redirect URLs* (rien retiré) |

## 7. Tests réalisés (phase 6)

| Domaine | Résultat sur Render |
|---|---|
| Simulation locale (port 10000, sans variables Vercel) | Pages, 404, Admin protégée, plan du site (48 adresses, 0 `localhost`), en-têtes, images : ✅ |
| Réveil après mise en veille | ≈ 20 à 30 s (Render annonce jusqu'à 50 s) |
| Pages FR/EN, projets, navigation, bouton FR/EN, diaporama, thème | ✅ |
| Mobile (375 px) et ordinateur (1280 px), menu mobile, débordement | ✅ |
| Console du navigateur | ✅ aucune erreur |
| Plan du site, robots.txt, adresse officielle, partage | ✅ vers l'adresse principale Vercel (pas de doublon SEO) |
| En-têtes de sécurité, `/admin` et ouverture de ressource sans connexion | ✅ |
| Formulaire de contact (écriture Supabase) | ✅ |
| Notification Gmail | ✅ après correction de la clé |
| Connexion Admin, tableau de bord, 14 modules | ✅ |
| Écriture depuis l'Admin | ✅ suppression des 4 messages de test (4 messages d'origine intacts) |

Seules données de production touchées : 4 messages de test (autorisés), supprimés ensuite.

## 8. Difficultés rencontrées

| # | Difficulté |
|---|---|
| 1 | Pas de Docker ni de `pg_dump` sur l'ordinateur : l'export officiel de Supabase en ligne de commande était impossible |
| 2 | Une restauration ne doit jamais pouvoir écraser la production |
| 3 | Render refuse `maxShutdownDelaySeconds` en offre gratuite |
| 4 | Notification Gmail absente depuis Render (« Service d'envoi d'e-mails injoignable ») |
| 5 | Page projet inexistante : code 200 sur Render (404 sur Vercel) |
| 6 | Service endormi au premier test (offre gratuite) |

## 9. Solutions apportées

| # | Solution |
|---|---|
| 1 | Script de sauvegarde en Node.js avec la session administratrice (lecture seule) et manifeste d'empreintes |
| 2 | Restauration uniquement vers un **nouveau** projet, avec trois protections (adresse de production refusée, adresse non Supabase refusée, arrêt si des données existent) |
| 3 | Réglage retiré (Render applique déjà 30 s par défaut) ; à remettre avec une offre payante |
| 4 | Diagnostic en trois temps sans jamais afficher la clé : `TypeError` → « invalid header value » → clé de 84 caractères au lieu de 36 avec des caractères invalides (texte en trop collé). Clé corrigée dans Render ; code rendu plus robuste |
| 5 | Conservé et documenté : la page porte `noindex` (sans effet sur Google) ; la corriger empêcherait les nouveaux projets créés dans l'Admin de s'afficher sans reconstruire le site |
| 6 | Mesuré et documenté : impose une offre payante si Render devient l'hébergement principal |

## 10. État final

| Élément | État |
|---|---|
| Site principal | **Vercel**, inchangé (`main`, `71bf3c2`) |
| Site Render | En ligne et validé (branche `migration-render`), offre gratuite |
| Branche `main` | Inchangée, synchronisée avec GitHub |
| Branche `migration-render` | Outils de sauvegarde et de restauration, configuration Render, documentation |
| Tag de référence | `sauvegarde-avant-render-2026-12-03` |
| Sauvegarde Supabase | OneDrive, vérifiée |
| Base de production | Intacte (hors 4 messages de test supprimés) |

## 11. Étapes restant à effectuer (chacune sur décision d'Aissatou)

1. **Tester la restauration** sur un projet Supabase séparé (`restauration.md`, §9) — le dossier de test est prêt.
2. **Choisir l'hébergement principal** :
   - garder Vercel (Render en secours, offre gratuite) ;
   - ou basculer sur Render : passer le service sur une offre payante, remettre `maxShutdownDelaySeconds: 30`, mettre `branch: main` dans `render.yaml`.
3. **Fusionner `migration-render` dans `main`** (par une *pull request*, après relecture) : apporte les scripts, la documentation et la robustesse de l'envoi d'e-mails ; Vercel passera alors à Node.js 24 (à vérifier sur le premier déploiement).
4. **Adresse principale** : la même `NEXT_PUBLIC_SITE_URL` sur Vercel et Render ; à changer si Render devient principal (ou si un nom de domaine personnel est acheté).
5. **Sort de Vercel** : seulement après la bascule et une période de validation.
6. Ranger les valeurs de `.env.local` dans un **gestionnaire de mots de passe**.
7. Décider du fichier non suivi `docs/presentation/Backup-restauration-migration.pdf` (l'ajouter au dépôt ou non) et du dossier `C:\dev\portfolio-test-restauration` (le garder pour le test, ou le supprimer).

## 12. Checklist de maintenance

**Chaque mois (ou avant toute grosse modification)**

- [ ] Lancer la sauvegarde Supabase : `node scripts/sauvegarde-supabase.mjs "<dossier Sauvegardes>"`, vérifier « Aucune erreur ».
- [ ] Garder au moins les 3 dernières sauvegardes ; ne jamais les mettre sur GitHub.
- [ ] Vérifier le tableau de bord Supabase (*Advisors → Security*) : 0 erreur.

**Avant chaque mise à jour du site**

- [ ] Travailler sur une branche, pas directement sur `main`.
- [ ] `npm run lint` et `npm run build` sans erreur.
- [ ] Toute nouvelle table ou colonne : un nouveau fichier dans `supabase/migrations/`, ajouté à la liste des tables des scripts de sauvegarde et de restauration.
- [ ] Toute nouvelle variable : ajoutée à `.env.example`, `render.yaml` (`sync: false`) et `configuration-et-sauvegarde.md`, puis saisie chez **chaque** hébergeur, sur **une seule ligne**, sans espace.

**Après chaque mise en ligne**

- [ ] Ouvrir le site (FR et EN), une page projet, le formulaire de contact (message de test, notification Gmail, puis suppression).
- [ ] Consulter les journaux de l'hébergeur (recherche `[Contact]`, `[Supabase]`, `[Admin]`).
- [ ] En cas de problème : retour au déploiement précédent (Vercel / Render), puis correction.

**Après chaque étape importante**

- [ ] Créer un tag de référence : `git tag -a sauvegarde-AAAA-MM-JJ -m "…"` puis `git push origin sauvegarde-AAAA-MM-JJ`.

**Deux fois par an**

- [ ] Tester la restauration sur un projet séparé (`restauration.md`, §9).
- [ ] Mettre à jour les dépendances (`npm outdated`, `npm audit`), puis tester.
- [ ] Changer la clé Resend si elle a pu être exposée, et vérifier que les mots de passe respectent la règle des 12 caractères.

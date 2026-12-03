# Procédure de restauration du portfolio

> Document créé le 03/12/2026 (phase 3 de la mission « Backup, restauration et migration »).
> Point de référence : tag `sauvegarde-avant-render-2026-12-03` (commit `71bf3c2`) et sauvegarde Supabase `supabase-2026-12-03_18h43`.
> Variables, réglages et contenu des sauvegardes : voir [`configuration-et-sauvegarde.md`](configuration-et-sauvegarde.md).

**Règles de sécurité de toute restauration**

- On restaure **à côté** (nouveau dossier, nouveau projet Supabase), jamais par-dessus ce qui fonctionne encore.
- On ne réécrit jamais la branche `main` (pas de `git reset --hard` ni de `git push --force`) : pour annuler une version, on utilise `git revert` ou le retour arrière de l'hébergeur.
- Le script de restauration des données **refuse de viser le projet Supabase de production**.
- Les sauvegardes et le fichier SQL généré contiennent des données personnelles : jamais sur GitHub.

## 0. Quel scénario ?

| Problème | Solution la plus rapide | Sections |
|---|---|---|
| Le site en ligne est cassé après une mise à jour | Revenir au déploiement précédent chez l'hébergeur (Vercel : *Deployments* → déploiement précédent → *Instant Rollback* ; Render : *Events* → *Rollback*), puis corriger avec `git revert` | 2 |
| Le dossier du projet est perdu ou abîmé sur l'ordinateur | Récupérer le dépôt depuis GitHub | 1 à 4, 7, 8 |
| Le projet Supabase est perdu ou ses données sont gravement abîmées | Restaurer la sauvegarde dans un **nouveau** projet Supabase, puis y rebrancher le site | 5, 6, 8 |
| Quelques lignes supprimées par erreur (un projet, un message…) | Retrouver la ligne dans `tables/<table>.json` de la dernière sauvegarde et la ressaisir dans l'Admin | — |

## 1. Récupérer le dépôt depuis GitHub

Dans un **nouveau** dossier (le dossier actuel n'est pas touché) :

```powershell
git clone https://github.com/aissatoufayewane/portfolio.git C:\dev\portfolio-restauration
```

```powershell
cd C:\dev\portfolio-restauration
```

## 2. Revenir au commit de sauvegarde

Créer une branche de travail à partir du tag de référence (sans modifier `main`) :

```powershell
git switch -c restauration sauvegarde-avant-render-2026-12-03
```

Vérifier : `git log --oneline -1` doit afficher `71bf3c2`.

Si la version en ligne doit revenir à cet état, on ne réécrit pas `main` : on utilise d'abord le retour arrière de l'hébergeur (tableau du §0), puis on annule les commits fautifs sur `main` avec `git revert <commit>`, qui ajoute un commit d'annulation sans effacer l'historique.

## 3. Réinstaller les dépendances

Node.js **20.9 ou plus** (22 LTS conseillé). Installation exacte, d'après `package-lock.json` :

```powershell
npm ci
```

## 4. Reconstituer les variables d'environnement

Copier `.env.example` en `.env.local`, puis remplir les 5 valeurs (où les trouver : `configuration-et-sauvegarde.md`, §2) :

```powershell
Copy-Item .env.example .env.local
```

`NEXT_PUBLIC_SITE_URL` peut rester vide en local.

## 5. Reconnecter Supabase

- **Le projet Supabase existe toujours** : il suffit de mettre son adresse et sa clé publique dans `.env.local`. Rien d'autre à faire.
- **Le projet est perdu ou abîmé** : suivre le §6, puis mettre l'adresse et la clé publique du **nouveau** projet dans `.env.local` et chez l'hébergeur (puis redéployer : les variables `NEXT_PUBLIC_…` sont intégrées au moment de la construction).

## 6. Restaurer la base de données dans un nouveau projet

**6.1 Créer le projet** : supabase.com → *New project* (région proche, par exemple Europe). Noter son adresse et sa clé publique (*Project Settings → API Keys*).

**6.2 Recréer la structure** : *SQL Editor* → exécuter, dans cet ordre, le contenu de :

1. `supabase/migrations/20261128120000_schema_initial.sql`
2. `supabase/migrations/20261201120000_maintenance_cv_visites.sql`
3. `supabase/migrations/20261202120000_ressources_certifications_badge.sql`

Ne **pas** exécuter `seed.sql` (le contenu vient de la sauvegarde ; la restauration s'arrête d'elle-même si un profil existe déjà).

**6.3 Recréer le compte administrateur** :

- *Authentication → Users → Add user* (e-mail et mot de passe choisis par l'administratrice) ;
- *SQL Editor* : `supabase/donner-role-admin.sql` en remplaçant l'e-mail ;
- *Authentication → Sign In / Providers* : désactiver les inscriptions publiques, mots de passe de 12 caractères minimum ;
- *Authentication → URL Configuration* : adresse du site et `http://localhost:3000`.

**6.4 Restaurer les données** : générer le fichier SQL (aucune connexion, il est créé dans le dossier de sauvegarde) :

```powershell
node scripts/restauration-supabase.mjs sql "<dossier de sauvegarde>" "https://<nouveau-projet>.supabase.co"
```

Puis ouvrir `restauration-donnees.sql` (dans le dossier de sauvegarde), copier tout son contenu dans le *SQL Editor* du nouveau projet et l'exécuter. La dernière requête affiche le nombre de lignes par table : comparer avec `manifeste.json`.

**6.5 Restaurer les fichiers** (photo, images, CV, ressources, attestations) — connexion avec le compte administrateur du **nouveau** projet, tapée dans le terminal :

```powershell
node scripts/restauration-supabase.mjs fichiers "<dossier de sauvegarde>" "https://<nouveau-projet>.supabase.co" "<clé publique du nouveau projet>"
```

Le script annonce le nombre de fichiers envoyés et d'échecs (attendu : autant de fichiers que dans `manifeste.json`, 0 échec).

## 7. Relancer le projet en local

```powershell
npm run dev
```

Site : `http://localhost:3000` ; Admin : `http://localhost:3000/admin`. Avant une mise en ligne : `npm run lint` puis `npm run build`.

## 8. Vérifier que tout fonctionne

- [ ] Accueil FR (`/`) et EN (`/en`) : textes, photo, projets, parcours, contact.
- [ ] Une page projet avec sa galerie (diaporama) et une page projet inconnue (404).
- [ ] Bouton « Voir mon CV » : le PDF s'ouvre dans un nouvel onglet.
- [ ] Formulaire de contact : message reçu dans l'Admin **et** notification Gmail (puis supprimer le message de test).
- [ ] Connexion à l'Admin, tableau de bord (visiteurs, messages), un enregistrement dans un module puis son effet sur le site.
- [ ] Ressources (privé) : ouverture d'un fichier ; Certifications : affichage selon les interrupteurs.
- [ ] Maintenance : activer puis désactiver depuis le tableau de bord.
- [ ] `/sitemap.xml` et `/robots.txt` affichent la bonne adresse du site.
- [ ] Aucune erreur dans la console du navigateur ni dans les journaux de l'hébergeur.

## 9. Tester la restauration sans risque (environnement séparé)

À faire au moins une fois, puis après chaque changement important de la base. Rien ne touche le site en ligne ni le projet Supabase actuel.

> **Statut au 03/12/2026** : test **reporté** sur décision d'Aissatou. Le dossier `C:\dev\portfolio-test-restauration` est déjà préparé (dépôt au tag de référence, dépendances installées, `.env.local` vide à remplir avec le projet de test). Le script a été vérifié sans base (refus de la production, génération complète du SQL), mais **la restauration n'a pas encore été exécutée sur une vraie base**.

1. Créer un **second projet Supabase gratuit**, nommé par exemple `portfolio-test-restauration` (l'offre gratuite permet deux projets).
2. Récupérer le dépôt dans `C:\dev\portfolio-test-restauration` (§1 et §2), puis `npm ci` (§3).
3. Dans ce dossier, créer `.env.local` avec l'adresse et la clé publique du **projet de test** (pas besoin des variables Resend pour ce test).
4. Restaurer la structure, l'administratrice, les données et les fichiers dans le projet de test (§6).
5. Lancer le site de test (`npm run dev`, sur `http://localhost:3000` si le site principal n'est pas lancé) et dérouler la liste du §8 (sauf la notification Gmail).
6. Noter le résultat (date, sauvegarde utilisée, problèmes) dans ce document.
7. Ensuite, au choix : mettre le projet de test en pause ou le supprimer (Supabase → *Project Settings*), et supprimer le dossier de test.

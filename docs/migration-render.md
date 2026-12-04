# Migration vers Render

> Document créé le 03/12/2026 (phase 4 de la mission « Backup, restauration et migration »).
> Règles : Supabase reste la base de données ; Vercel reste en ligne tant que Render n'est pas validé ; aucune valeur secrète dans le dépôt.

## 1. Type de service : Web Service Node.js

| Option Render | Adaptée ? | Raison |
|---|---|---|
| Static Site | ❌ | Le site a un proxy (`/admin`), 20 fichiers d'actions serveur, 3 routes API, une connexion et un cache de pages rafraîchi par l'Admin : il lui faut un serveur |
| **Web Service (Node)** | ✅ | `next start` lance le serveur Next.js complet, comme sur un ordinateur |
| Base de données Render | Non concerné | Supabase reste la base de données |

## 2. Compatibilité vérifiée

| Élément | Sur Render | Vérification |
|---|---|---|
| Construction | `npm ci && npm run build` (installation exacte d'après `package-lock.json`) | Construction réussie en simulant Render (`RENDER_EXTERNAL_URL`, sans variables Vercel) |
| Démarrage | `npm run start` (`next start`) | Serveur lancé sur le port 10000 |
| Port | `next start` lit la variable `PORT` fournie par Render et écoute sur `0.0.0.0` | Documentation Next.js 16 (`next start`, options `-p` et `-H`) |
| Node.js | `engines.node: 24.x` dans `package.json` (avec une borne haute, comme le recommande Render) | — |
| Proxy `/admin` | Fonctionne sans changement | `/admin` → 307 vers `/admin/login` |
| Pages FR / EN, pages projets, 404 | Fonctionnent | 200, 200, 200, 200, 404 |
| Routes API (`/attestations/[id]`…) | Fonctionnent | 404 pour une attestation inexistante |
| Optimisation des images (`next/image` + `sharp`) | Fonctionne sans configuration | Image servie en 200 |
| En-têtes de sécurité (`next.config.ts`) | Conservés (envoyés par Next.js lui-même) | CSP, `X-Frame-Options: DENY`, `nosniff` présents |
| `after()` (notification Gmail) | Pris en charge par `next start` ; délai d'arrêt de 30 s par défaut chez Render (`maxShutdownDelaySeconds` refusé en offre gratuite, à ajouter avec une offre payante) | À vérifier en ligne (phase 6) |
| Cache des pages (`"use cache"`, `updateTag`) | Fonctionne avec **une seule instance** (cache propre à chaque instance) | `numInstances: 1` |
| CORS | Non concerné : le navigateur ne parle qu'au site ; Supabase est appelé avec sa propre clé | — |
| Redirections | Aucune redirection propre à Vercel (pas de `vercel.json`) | — |
| Fonctions serverless Vercel | Aucune bibliothèque Vercel : le même code tourne dans le serveur Node | — |

## 3. Adaptations effectuées (branche `migration-render`)

| Fichier | Changement | Pourquoi |
|---|---|---|
| `src/lib/site-url.ts` | Si `NEXT_PUBLIC_SITE_URL` est vide : adresse Vercel, **puis adresse Render** (`RENDER_EXTERNAL_URL`), puis `localhost` | Sans cela, le plan du site, `robots.txt`, les adresses officielles et le partage indiqueraient `http://localhost:3000` sur Render. Vérifié : 48 adresses Render, 0 `localhost` dans le plan du site |
| `package.json` | `"engines": { "node": "24.x" }` | Même version de Node.js partout (24 = version LTS et version par défaut de Render). **Vercel l'utilisera aussi** quand cette branche sera fusionnée dans `main` |
| `render.yaml` | Nouveau : service, région, commandes, contrôle de santé, une instance, variables à saisir | Configuration reproductible (« Blueprint ») |
| `.env.example` | Explication de `NEXT_PUBLIC_SITE_URL` (adresse principale) | Éviter un doublon SEO entre Vercel et Render |
| `src/lib/supabase/env.ts` | Message d'erreur : « Vercel ou Render » | Texte uniquement |

Aucun changement d'architecture, aucune modification de la base Supabase.

## 4. Points de vigilance

1. **Offre gratuite** : 0,1 processeur et 512 Mo de mémoire ; le service **s'endort après 15 minutes** sans visite et met **environ 1 minute** à se réveiller ; pendant le sommeil, `robots.txt` répond « tout interdire » aux moteurs de recherche ; 750 heures par mois. Suffisant pour tester, **pas pour remplacer Vercel** auprès des recruteurs : prévoir une offre payante si Render devient l'hébergement principal. La construction du site avec 512 Mo peut aussi échouer (à observer en phase 5).
2. **Adresse principale (SEO)** : tant que les deux sites sont en ligne, mettre la **même** `NEXT_PUBLIC_SITE_URL` sur Vercel et Render (l'adresse que Google doit retenir), sinon Google voit deux sites identiques.
3. **Disque éphémère** : effacé à chaque redémarrage ; sans conséquence ici (aucun fichier n'est écrit sur le serveur : tout est dans Supabase ; les pages en cache se recréent seules).
4. **Ports bloqués sur l'offre gratuite** (25, 465, 587) : sans conséquence, Resend est appelé par son API (HTTPS).
5. **Branche suivie** : `render.yaml` visait `migration-render` pendant le test ; **depuis le 04/12/2026, il vise `main`**, comme Vercel (même code, mêmes protections : adresse Admin personnalisée, blocage des connexions). Le Blueprint doit lui aussi pointer sur `main` (Render → Blueprint → *Settings* → *Branch*).
6. **Prévisualisations Vercel** : chaque envoi de la branche `migration-render` sur GitHub crée aussi un déploiement de *prévisualisation* chez Vercel (adresse à part). Le site principal de Vercel n'est pas touché (il ne suit que `main`).

## 5. Étapes dans le tableau de bord Render (phase 5)

1. Créer un compte sur **render.com** (ou se connecter) et **relier GitHub**, en n'autorisant que le dépôt `aissatoufayewane/portfolio`.
2. *New* → **Blueprint** → choisir le dépôt `portfolio` et la branche **`migration-render`** : Render lit `render.yaml`.
3. Saisir les 5 variables demandées (valeurs : `.env.local` et `configuration-et-sauvegarde.md`, §2) :
   - `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` : celles du projet Supabase **actuel** ;
   - `NEXT_PUBLIC_SITE_URL` : l'adresse principale choisie (pour le test : `https://aissatoufaye.vercel.app`, pour ne pas créer de doublon SEO) ;
   - `RESEND_API_KEY` et `CONTACT_NOTIFY_EMAIL` : comme sur Vercel.
4. Lancer la création (*Apply*) et suivre les journaux de construction et de démarrage.
5. Supabase → *Authentication → URL Configuration* → *Redirect URLs* : ajouter l'adresse Render (`https://<service>.onrender.com`), sans retirer celles de Vercel.
6. Phase 6 : tests complets et comparaison avec Vercel.

## 6. Bascule définitive (plus tard, sur décision)

Seulement après validation des tests : passer le service sur une offre payante, mettre `branch: main` dans `render.yaml`, fusionner `migration-render` dans `main`, choisir l'adresse principale (`NEXT_PUBLIC_SITE_URL` des deux côtés), puis décider du sort de Vercel (le garder en secours ou le désactiver). Chaque étape est soumise à validation.

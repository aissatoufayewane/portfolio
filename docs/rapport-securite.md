# Mini rapport de sécurité

> Livrable de l'étape 13 du brief (test → résultat → correction).
> Tous les tests sont réalisés **uniquement sur ce projet** (site https://aissatoufaye.vercel.app et sa base Supabase).
> Aucun test n'a supprimé ou modifié de vraies données : les tests d'attaque visent des données de test créées pour l'occasion.

## Synthèse (29/11/2026, mises à jour le 30/11/2026 : notification Gmail ; le 01/12/2026 : maintenance, CV, visiteurs ; le 02/12/2026 : ressources, certifications, badge ; le 04/12/2026 : adresse Admin, limitation des connexions)

| Domaine | Tests | Réussis | À compléter |
|---|---|---|---|
| 1. Règles RLS de la base | 9 | 9 | 0 |
| 2. Formulaire de contact | 9 | 9 | 0 |
| 3. Pages et projets masqués | 3 | 3 | 0 |
| 4. Accès à l'espace Admin | 10 | 10 | 0 |
| 5. Modules de l'Admin et envoi de fichiers | 30 | 30 | 0 |
| 6. Secrets et dépendances | 6 | 6 | 0 |
| 7. En-têtes de sécurité HTTP | 3 | 3 | 0 |
| 8. Revérification sur le site en ligne | 5 | 5 | 0 |
| 9. Audit Supabase (Security Advisor) | 1 | 1 | 0 |
| 9 bis. Maintenance, CV, visiteurs | 15 | 15 | 0 |
| 9 ter. Ressources, certifications, badge | 26 | 26 | 0 |
| 9 quater. Adresse Admin, connexions, tableau | 16 | 16 | 0 |
| **Total** | **133** | **133** | **0** |

**Aucune faille ouverte connue.** Les points d'amélioration restants sont décrits en section 11.

**Défense en profondeur** : une action sur l'Admin doit franchir quatre verrous indépendants.
1. `src/proxy.ts` : toute page `/admin/*` sans session admin est redirigée vers `/admin/login`.
2. La mise en page protégée de l'Admin revérifie la session et le rôle `admin` côté serveur.
3. Chaque Server Action commence par `requireAdmin()` : une Server Action est une adresse publique, elle revérifie donc tout.
4. La RLS de la base refuse toute écriture sans le rôle `admin`, même si les trois verrous précédents étaient contournés.

## 1. Règles RLS de la base Supabase (étape 9)

Méthode : un script se comporte comme un **visiteur malveillant** qui utilise la clé publique directement,
sans passer par le site (le cas le plus défavorable).

| # | Test | Attendu | Résultat | Statut |
|---|---|---|---|---|
| 1 | Lire les projets | 7 projets, sans le projet masqué | 7 projets, projet masqué absent | ✅ |
| 2 | Demander le projet masqué par son slug | Aucun résultat | 0 résultat | ✅ |
| 3 | Lire les messages reçus | Refusé | Refusé (code 42501, permission refusée) | ✅ |
| 4 | Modifier le profil | Refusé | 0 ligne modifiée (filtré par la RLS) | ✅ |
| 5 | Publier le projet masqué | Refusé | 0 ligne modifiée | ✅ |
| 6 | Supprimer les compétences | Refusé | 0 ligne supprimée | ✅ |
| 7 | Créer un faux projet | Refusé | Refusé (42501) | ✅ |
| 8 | Envoyer un message déjà marqué « lu » | Refusé | Refusé (42501) | ✅ |
| 9 | Envoyer un message invalide (nom trop court, e-mail invalide) | Refusé | Refusé (23514, contrainte CHECK) | ✅ |

Correction nécessaire : aucune.

## 2. Formulaire de contact (étapes 6 et 12)

| # | Test | Attendu | Résultat | Statut |
|---|---|---|---|---|
| 1 | Envoi vide | Erreurs affichées, pas d'envoi | 3 erreurs affichées sous les champs | ✅ |
| 2 | E-mail invalide (côté serveur, sans le navigateur) | Refusé | Refusé | ✅ |
| 3 | Message trop court (côté serveur) | Refusé | Refusé | ✅ |
| 4 | Code `<script>` dans le nom | Traité comme du texte | Accepté comme texte, jamais exécuté (React échappe l'affichage) | ✅ |
| 5 | Champ piège (honeypot) rempli | Ignoré en silence | Ignoré | ✅ |
| 6 | Version anglaise : données invalides envoyées directement au serveur | Refusées, messages en anglais | « Some fields are incorrect… », une erreur par champ | ✅ |
| 7 | Langue invalide envoyée au serveur (`"<script>"` au lieu de `fr` / `en`) | Valeur ignorée | Le serveur utilise le français, sans erreur | ✅ |
| 8 | Notification Gmail (Resend, 30/11/2026) : message de test avec `<b>` dans le nom et `<script>` dans le texte | E-mail reçu, code affiché comme du texte, « Répondre » vers le visiteur | Reçu dans Gmail ; balises visibles, jamais interprétées ; réponse adressée au visiteur | ✅ |
| 9 | Clé `RESEND_API_KEY` | Côté serveur uniquement | Sans préfixe `NEXT_PUBLIC_`, absente du code et de GitHub ; en cas d'échec d'envoi, seul le code d'erreur est noté dans les journaux | ✅ |

## 3. Pages et projets masqués (étape 7)

| # | Test | Résultat | Statut |
|---|---|---|---|
| 1 | Adresse inconnue (`/de`, `/en/blog`) | Page 404 personnalisée (français + anglais) | ✅ |
| 2 | Adresse d'un projet masqué | Page 404 ; le contenu du projet n'est jamais envoyé | ✅ |
| 3 | Première visite d'une adresse de projet inconnue en production | Code 404 dès la première visite (FR et EN). Auparavant : code 200 + page 404 + `noindex` ; résolu par la nouvelle structure bilingue | ✅ |

## 4. Accès à l'espace Admin (étapes 10 et 12)

| # | Test | Attendu | Résultat | Statut |
|---|---|---|---|---|
| 1 | Ouvrir `/admin` sans être connecté | Redirection vers la connexion | Code 307 → `/admin/login` | ✅ |
| 2 | Ouvrir une autre adresse `/admin/...` sans être connecté | Redirection | Code 307 → `/admin/login` | ✅ |
| 3 | Connexion avec un e-mail inconnu / mauvais mot de passe | Message générique, sans indiquer ce qui est faux | « E-mail ou mot de passe incorrect. » | ✅ |
| 4 | Pages Admin indexables par Google ? | Non | Balise `noindex, nofollow` + `Disallow: /admin` dans robots.txt | ✅ |
| 5 | Compte valide mais sans le rôle `admin` (compte de test créé dans Supabase, puis supprimé) | Refusé et déconnecté | « E-mail ou mot de passe incorrect », reste sur la page de connexion, Admin jamais affiché. Testé en ligne par Aissatou ; compte de test supprimé ensuite | ✅ |
| 6 | Essais répétés de mots de passe | Bloqués | Limitation automatique de Supabase Auth (message « Trop de tentatives ») | ✅ |
| 7 | Mot de passe dans le code ou sur GitHub | Jamais | Aucun ; le rôle est donné par un script SQL sans mot de passe | ✅ |
| 8 | Connexion réelle de l'administratrice (local et en ligne) | Accès à `/admin` | Réussie, testée par Aissatou | ✅ |
| 9 | Déconnexion puis retour sur `/admin` | Redirection vers la connexion | Réussie, testée par Aissatou | ✅ |
| 10 | Inscriptions publiques | Désactivées | Option « Allow new users to sign up » désactivée dans Supabase | ✅ |

## 5. Modules de l'Admin et envoi de fichiers (étape 12)

| # | Test | Attendu | Résultat | Statut |
|---|---|---|---|---|
| 1 | Envoyer un faux fichier image (signature d'un programme `.exe`, renommé `photo.jpg`, type déclaré `image/jpeg`) | Refusé par le serveur | « Format refusé : seules les images JPG, PNG ou WebP sont acceptées » (vérification des premiers octets du fichier) | ✅ |
| 2 | Envoyer une image de 3 Mo | Refusée | « Image trop lourde (3.0 Mo) : 2 Mo maximum » ; refusée aussi côté serveur et par le bucket Supabase (2 Mo) | ✅ |
| 3 | Enregistrer avec un champ français obligatoire vide | Refusé, rien n'est enregistré | Erreur sous le champ, curseur placé sur le champ | ✅ |
| 4 | Taille maximale d'une requête vers une Server Action | Limitée | 4,5 Mo (`serverActions.bodySizeLimit`, limite de Vercel) | ✅ |
| 5 | Galerie : envoi de 4 fichiers dont un faux PNG (signature `.exe`) et une image de 3 Mo | Les 2 images valides passent, les 2 autres sont refusées sans bloquer l'envoi | Faux PNG refusé **par le serveur** (signature), image de 3 Mo refusée par le navigateur ; 2 images ajoutées | ✅ |
| 6 | Suppression d'une image de la galerie | Fichier supprimé du stockage | Le fichier renvoie une erreur (400) après suppression, l'autre reste accessible | ✅ |
| 7 | Suppression d'un projet avec des images | Fichiers supprimés du stockage | Le fichier restant renvoie une erreur (400) ; page du projet en 404 | ✅ |
| 8 | Slug d'un projet déjà utilisé ou lien en `http://` | Refusés | « Cette adresse est déjà utilisée… » ; « L'adresse doit commencer par https:// » | ✅ |
| 9 | Projet créé masqué | Invisible pour le public | Absent de l'accueil, page en 404 | ✅ |
| 10 | CV : faux PDF (texte renommé `.pdf`, type déclaré `application/pdf`) | Refusé par le serveur | « Format refusé : le fichier n'est pas un vrai PDF » (signature `%PDF-` absente) | ✅ |
| 11 | CV de 5 Mo | Refusé | « Fichier trop lourd (5.0 Mo) : 4 Mo maximum » (navigateur), limite revérifiée par le serveur | ✅ |
| 12 | Remplacement du CV | Ancien fichier supprimé du stockage | Ancien fichier en erreur (400), nouveau accessible | ✅ |
| 13 | Retrait du CV | Bouton retiré du site, fichier supprimé | Bouton absent, fichier en erreur (400) | ✅ |
| 14 | Données personnelles de tiers dans le CV (règle 7 du brief) | Rappel visible | Avertissement permanent dans le module CV | ✅ |
| 15 | Apparence : appel direct de la Server Action (sans passer par le formulaire) avec `couleur_principale: "rouge"` et `police_titres: "comic-sans"` | Refusé par le serveur | « Ce choix n'est pas autorisé par les règles de design », erreur sur chaque champ ; rien n'est enregistré. La base refuse aussi ces valeurs (contrainte `CHECK`) | ✅ |
| 16 | Apparence : même appel sans être connectée | Refusé | Redirection vers la connexion (307) par `proxy.ts` | ✅ |
| 17 | SEO : titre de 75 caractères (limite 70) | Refusé | Formulaire : « 70 caractères maximum », curseur placé sur le champ. Appel direct au serveur (titre 75, description 200) : refusé avec une erreur par champ. La base impose aussi ces limites (`CHECK`) | ✅ |
| 18 | SEO : faux fichier image (signature `.exe`, nommé `partage.png`, type `image/png`) | Refusé par le serveur | Le navigateur le laisse passer (il ne voit que le type déclaré) ; le serveur le refuse en lisant les premiers octets | ✅ |
| 19 | SEO : retrait de l'image de partage | Fichier supprimé du stockage, balise retirée | Ancienne image en erreur (400), balise `og:image` absente de la page | ✅ |
| 20 | `robots.txt` et plan du site | `/admin` exclu, projets masqués absents | `Disallow: /admin` ; `sitemap.xml` = accueil + projets publiés en FR et EN, le projet masqué n'y figure pas. (robots.txt n'est qu'une consigne : l'Admin reste protégé par la connexion) | ✅ |
| 21 | Messages : message envoyé avec `<script>alert(1)</script><img src=x onerror=alert(2)>` (injection de code, « XSS ») | Affiché comme du texte, rien ne s'exécute | Texte visible tel quel dans l'Admin ; aucune balise `script` ni `img` créée dans la page (React échappe le texte) | ✅ |
| 22 | Messages : lecture et modification avec la clé publique (API Supabase, sans session) | Refusées | Lecture : 401 ; modification d'un message de test : 401 (droit `select` retiré au public + RLS) | ✅ |
| 23 | Messages : suppression d'un message de test sans être connectée (appel direct de la Server Action) | Refusée | Redirection vers la connexion (307) par `proxy.ts` ; le message est toujours là | ✅ |
| 24 | Messages : suppression depuis l'Admin | Confirmation obligatoire | Fenêtre « La suppression est définitive : le message ne pourra pas être récupéré. » avant toute suppression | ✅ |
| 25 | Sécurité : changement de mot de passe et « déconnecter tous les appareils » appelés sans être connectée | Refusés | Redirection vers la connexion (307) pour les deux actions | ✅ |
| 26 | Sécurité : nouveau mot de passe trop faible envoyé directement au serveur (`court1`, confirmation différente, mot de passe actuel vide) | Refusé avant toute vérification du compte | « 12 caractères minimum », « non identiques », « Saisissez votre mot de passe actuel » | ✅ |
| 27 | Sécurité : le mot de passe actuel est revérifié avant le changement | Changement impossible sans l'ancien mot de passe, même avec la session ouverte | Vérification avec un client séparé, sans cookie ; la session de vérification est fermée aussitôt (portée « local ») | ✅ |
| 28 | Sécurité : mots de passe dans les journaux ou renvoyés au navigateur | Jamais | Seul le code d'erreur Supabase est journalisé ; les champs sont vidés après chaque envoi | ✅ |
| 29 | Sécurité : mauvais mot de passe actuel (test fait par l'administratrice) | Refusé, mot de passe inchangé | « Le mot de passe actuel est incorrect » | ✅ |
| 30 | Sécurité : nouveau mot de passe trop faible `abc123` (test fait par l'administratrice) | Envoi bloqué | Règles restées grises, erreur « 12 caractères minimum » | ✅ |

> Les tests 29 et 30 ont été réalisés par l'administratrice elle-même : l'assistant IA n'a jamais saisi de mot de passe (règle de sécurité du projet).

## 6. Secrets et dépendances (étape 13)

| # | Test | Méthode | Résultat | Statut |
|---|---|---|---|---|
| 1 | `.env.local` exclu de Git | `git check-ignore .env.local` | Exclu | ✅ |
| 2 | Fichier `.env` envoyé un jour sur GitHub | Liste de tous les fichiers de **tout l'historique** (32 commits) | Aucun (seul `.env.example`, sans valeurs) | ✅ |
| 3 | Clé ou mot de passe dans l'historique GitHub | Recherche dans les 32 commits : clé secrète `sb_secret_`, jeton JWT `eyJ…`, `service_role`, `password = "…"` | 0 correspondance | ✅ |
| 4 | Clé secrète dans le code envoyé au navigateur | Téléchargement des 15 fichiers JavaScript du site en ligne (810 Ko) et recherche des mêmes motifs | 0 correspondance. Même la clé **publique** n'y figure pas : toutes les lectures Supabase passent par le serveur | ✅ |
| 5 | Clé `service_role` utilisée dans le code | Recherche dans le code | Jamais utilisée : seule la clé publique sert, la sécurité repose sur la RLS | ✅ |
| 6 | Failles connues dans les dépendances | `npm audit` (625 paquets) | 0 vulnérabilité (ni faible, ni moyenne, ni haute, ni critique) | ✅ |

**Pourquoi la clé publique n'est pas un secret** : elle est faite pour être visible. Elle ne donne que les droits d'un visiteur,
et la RLS (section 1) décide ligne par ligne de ce qu'un visiteur peut lire ou écrire. La clé secrète (`service_role`),
qui contourne la RLS, n'est utilisée nulle part.

## 7. En-têtes de sécurité HTTP (étape 13)

Constat avant correction : seul `Strict-Transport-Security` (HTTPS obligatoire) était envoyé, ajouté automatiquement par Vercel.
Correction : ajout des en-têtes suivants dans `next.config.ts`, pour toutes les pages.

| En-tête | Valeur | Protège contre |
|---|---|---|
| `Content-Security-Policy` | `frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'` | Affichage du site dans un cadre piégé (clickjacking), objets intégrés, détournement des liens et des formulaires |
| `X-Frame-Options` | `DENY` | Clickjacking (anciens navigateurs) |
| `X-Content-Type-Options` | `nosniff` | Un fichier interprété comme un autre type (ex. : une « image » exécutée comme du code) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Fuite de l'adresse complète des pages vers les autres sites |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), browsing-topics=()` | Utilisation de la caméra, du micro ou de la position par un script |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` (Vercel) | Connexion non chiffrée |

| # | Test | Résultat | Statut |
|---|---|---|---|
| 1 | En-têtes présents sur le site en ligne | Les 6 en-têtes présents sur `/`, `/en` et l'Admin | ✅ |
| 2 | Rien n'est cassé | Thème clair / sombre, images Supabase, Admin : aucune erreur « Content Security Policy » dans la console | ✅ |
| 3 | Pages toujours préparées à l'avance | `/` et `/en` restent statiques au build | ✅ |

**Choix assumé : une CSP « légère »**. Une CSP stricte sur les scripts (`script-src`) bloquerait les petits scripts intégrés
dont Next.js a besoin, sauf à utiliser des « nonces » (signature unique par visite). Les nonces obligent à générer chaque page
à chaque visite : le site perdrait sa rapidité (pages statiques). Le risque principal qu'elle couvre, l'injection de code,
est déjà traité : React affiche toujours les textes comme du texte (tests 2.4 et 5.21) et toutes les saisies sont validées.
La vidéo YouTube intégrée reste autorisée (la CSP ne restreint pas les cadres que le site affiche, seulement l'inverse) ;
aucun projet n'a encore de vidéo, ce point sera revérifié aux étapes 15-16.

## 8. Revérification sur le site en ligne (29/11/2026)

| # | Test | Résultat | Statut |
|---|---|---|---|
| 1 | `/admin`, `/admin/messages`, `/admin/securite` sans session | 307 → connexion | ✅ |
| 2 | Lire les messages avec la clé publique | 401 | ✅ |
| 3 | Lire les projets masqués avec la clé publique | Liste vide | ✅ |
| 4 | Projet inconnu (`/projets/…` et `/en/projets/…`) | 404 | ✅ |
| 5 | En-têtes de sécurité | Présents (section 7) | ✅ |

## 9. Audit Supabase (Security Advisor)

| # | Test | Résultat | Statut |
|---|---|---|---|
| 1 | Outil d'audit intégré à Supabase (Advisors → Security Advisor), lancé par l'administratrice | **0 erreur**, **1 avertissement** : « Leaked Password Protection Disabled » (vérification des mots de passe déjà volés, via HaveIBeenPwned). L'activation a été tentée : refusée, l'option est réservée aux offres payantes de Supabase (« available on Pro Plans and up »). Risque faible ici : un seul compte, inscriptions fermées, mot de passe de 12 caractères minimum imposé par l'Admin **et** par Supabase Auth | ✅ (limite de l'offre gratuite) |

## 9 bis. Maintenance, CV désactivable et compteur de visites (01/12/2026)

Tests 1 à 10 : appels directs à la base avec la clé **publique** (comme un visiteur ou un attaquant, sans passer par le site).

| # | Test | Attendu | Résultat | Statut |
|---|---|---|---|---|
| 1 | Lire l'état de la maintenance | Autorisé (le site en a besoin) | Autorisé | ✅ |
| 2 | Activer la maintenance | Refusé | Refusé (42501) | ✅ |
| 3 | Lire les visites | Refusé | Refusé (42501) | ✅ |
| 4 | Ajouter une visite valide | Accepté | Accepté (201) | ✅ |
| 5 | Ajouter deux fois la même visite (même jour, visiteur, page) | Doublon refusé | Refusé (23505), comptée une seule fois | ✅ |
| 6 | Ajouter une visite avec une fausse date | Refusé | Refusé (42501 : la date n'est pas modifiable par le public) | ✅ |
| 7 | Ajouter une visite avec du code (`<script>`) à la place de la page | Refusé | Refusé (23514, contrainte CHECK) | ✅ |
| 8 | Lire les statistiques de visites | Refusé | Refusé (42501) | ✅ |
| 9 | Supprimer les visites | Refusé | Refusé (42501) | ✅ |
| 10 | Masquer le CV (`cv_actif`) | Refusé | 0 ligne modifiée (filtré par la RLS) | ✅ |
| 11 | Admin, module Maintenance : titre français vidé | Refusé | « Le titre en français est obligatoire » (même schéma Zod côté formulaire et serveur) | ✅ |
| 12 | Admin, module CV : désactiver puis réactiver | Bouton masqué puis réaffiché, fichier conservé | Conforme | ✅ |
| 13 | Maintenance activée : `/`, `/en`, page projet, `/admin` | Page de maintenance FR / EN + `noindex` ; Admin accessible | Conforme (Admin : 200) | ✅ |
| 14 | Construction du site pendant la maintenance | Réussie | Échec au premier essai → corrigé (section 10) → réussie | ✅ |
| 15 | Bouton « Voir mon CV » | Nouvel onglet, PDF servi en lecture | `target="_blank"`, `rel="noopener noreferrer"`, aucun téléchargement forcé | ✅ |

Vie privée du compteur : aucune adresse IP, aucun cookie, aucun navigateur enregistré. Seuls le jour, la page et un identifiant tiré au hasard (recréé chaque jour) sont gardés. L'administratrice connectée, les robots et le site en local ne sont pas comptés.

## 9 ter. Ressources privées, certifications et badge (02/12/2026)

Tests 1 à 13 : appels directs avec la clé **publique** (visiteur ou attaquant), sans passer par le site.

| # | Test | Attendu | Résultat | Statut |
|---|---|---|---|---|
| 1 | Lire les ressources | Refusé | Refusé (42501) | ✅ |
| 2 | Ajouter une ressource | Refusé | Refusé (42501) | ✅ |
| 3 | Lire les certifications | Seulement celles affichées | Liste vide tant qu'aucune n'est affichée | ✅ |
| 4 | Ajouter une fausse certification | Refusé | Refusé (42501) | ✅ |
| 5 | Lister le stockage privé « ressources » | Rien de visible | Liste vide | ✅ |
| 6 | Déposer un fichier dans « ressources » | Refusé | Refusé (400) | ✅ |
| 7 | Déposer un fichier dans « attestations » | Refusé | Refusé (400) | ✅ |
| 8 | Ouvrir un fichier privé par une adresse publique | Refusé | Refusé (400 : bucket non public) | ✅ |
| 9 | Lire le titre de la section Certifications | Autorisé | Autorisé | ✅ |
| 10 | Changer le badge de disponibilité | Refusé | 0 ligne modifiée (RLS) | ✅ |
| 11 | Attestation inexistante (`/attestations/999999`) | 404 | 404 | ✅ |
| 12 | Ouvrir une ressource sans être connectée (`/admin/ressources/1/ouvrir`) | Renvoi vers la connexion | 307 → `/admin/login` | ✅ |
| 13 | Ouvrir une attestation depuis l'Admin sans être connectée | Renvoi vers la connexion | 307 → `/admin/login` | ✅ |
| 14 | Admin : ajout d'une ressource « lien » (YouTube) | Enregistrée, miniature affichée | Conforme | ✅ |
| 15 | Admin : ajout d'une ressource « fichier » (PDF, nom avec accents et espaces) | Envoi direct au stockage privé, fiche enregistrée | Conforme (nom de fichier nettoyé) | ✅ |
| 16 | Admin : « Ouvrir » le fichier | Lien temporaire, PDF affiché | 200 `application/pdf`, lien à jeton | ✅ |
| 17 | Admin : filtres et recherche | Résultats filtrés | « Fichiers » → 1 résultat ; « youtube » → 1 résultat | ✅ |
| 18 | Admin : modification puis suppression des deux ressources | Fiches et fichier supprimés | Conforme | ✅ |
| 19 | Certification avec une date dans le futur | Refusé | « La date ne peut pas être dans le futur » | ✅ |
| 20 | Certification avec attestation PDF (privée par défaut) | Enregistrée, attestation ouvrable depuis l'Admin | Conforme | ✅ |
| 21 | Attestation **privée**, certification affichée : route publique et lien temporaire demandé directement au stockage | Refusés | 404 ; 400 | ✅ |
| 22 | Attestation rendue **consultable** | Bouton « Voir l'attestation » ; lien temporaire | 302 → PDF (200) | ✅ |
| 23 | Certification **masquée** (attestation toujours « consultable ») | Section absente, attestation inaccessible | Section absente ; 404 | ✅ |
| 24 | Suppression de la certification | Fiche et attestation supprimées | Conforme (404 ensuite) | ✅ |
| 25 | Badge « Disponible en freelance » | Pastille FR / EN (ordinateur et mobile) | « Disponible en freelance » / « Available for freelance » | ✅ |
| 26 | Interrupteur rapide de maintenance (tableau de bord) | Activation puis désactivation immédiates | Conforme | ✅ |

Après les tests : données de test supprimées, badge remis sur « Aucun », maintenance désactivée.

Limite assumée : les fichiers de ressources (jusqu'à 50 Mo) partent directement du navigateur vers le stockage, sans passer par le serveur du site. Leur contenu n'est donc pas analysé octet par octet (contrairement au CV, aux images et aux attestations). Le risque est faible : seule l'administratrice connectée peut déposer, le bucket n'accepte que les types de documents prévus et 50 Mo maximum, et les fichiers restent privés.

## 9 quater. Adresse Admin personnalisée, limitation des connexions, tableau des ressources (04/12/2026)

| # | Test | Attendu | Résultat | Statut |
|---|---|---|---|---|
| 1 | `/admin`, `/admin/login`, `/admin/messages`, `/admin/ressources/1/ouvrir` (adresse personnalisée définie) | 404 | 404 pour les 4 | ✅ |
| 2 | Adresse personnalisée sans connexion | Renvoi vers la connexion (à l'adresse personnalisée) | 307 → `…/login` | ✅ |
| 3 | Page de connexion à l'adresse personnalisée | Affichée | 200 | ✅ |
| 4 | Route d'ouverture de ressource à l'adresse personnalisée, sans connexion | Renvoi vers la connexion | 307 → `…/login` | ✅ |
| 5 | `robots.txt` | Ne cite plus l'Admin | « Allow: / » seulement | ✅ |
| 6 | Adresse personnalisée sur le site public (accueil, EN, projet, plan du site, robots.txt) | Jamais présente | Absente partout | ✅ |
| 7 | Liens de l'Admin connecté | Tous à l'adresse personnalisée | 25 liens, 0 lien `/admin` | ✅ |
| 8 | Les 15 pages de l'Admin et la navigation par le menu | Fonctionnent, page active signalée | 200 partout, menu à jour | ✅ |
| 9 | Lire la table `tentatives_connexion` (clé publique) | Refusé | Refusé (42501) | ✅ |
| 10 | Écrire dans la table (clé publique) | Refusé | Refusé (42501) | ✅ |
| 11 | 4 échecs enregistrés pour une empreinte de test | Blocage de 5 min au 4ᵉ | 0, 0, 0, puis 300 secondes | ✅ |
| 12 | Se débloquer soi-même (clé publique) | Refusé | Refusé (permission denied) | ✅ |
| 13 | Empreinte invalide | Refusée | Refusée (400) | ✅ |
| 14 | Test réel par l'administratrice : 4 mauvais mots de passe, puis le bon | Message de blocage, même avec le bon mot de passe ; connexion possible après 5 min | Conforme | ✅ |
| 15 | Tableau des ressources : tri (titre, type, date), filtre par module, recherche | Résultats corrects | A→Z, Z→A, par type ; filtre et recherche conformes ; ressources de test supprimées | ✅ |
| 16 | Tableau sur téléphone (375 px) | Cartes à la place du tableau, sans débordement | Conforme | ✅ |

Limites assumées : l'adresse personnalisée est une protection **en plus** (elle écarte les robots qui testent `/admin`), pas la protection principale (mot de passe, rôle admin, RLS). Le blocage vise un appareil ou une connexion internet (empreinte de l'IP) : un attaquant qui change d'adresse IP n'est pas bloqué, mais la protection de Supabase contre les essais répétés reste active ; inversement, plusieurs personnes partageant la même adresse IP (même réseau) partagent le compteur.

## 10. Corrections apportées pendant le projet (test → résultat → correction)

| Constat | Correction |
|---|---|
| Variables d'environnement Vercel non enregistrées : type « Secret » incompatible avec le préfixe `NEXT_PUBLIC_` | Type « Config » : la valeur est publique par nature (clé publique) |
| Adresse Supabase collée avec `/rest/v1/` | Adresse corrigée dans `.env.local` (sans jamais afficher la valeur) |
| Limite d'envoi de Vercel (4,5 Mo par requête) | CV limité à 4 Mo, vérifié dans le navigateur, sur le serveur et par le bucket |
| Première visite d'un projet inconnu en code 200 | Résolu : 404 dès la première visite depuis la structure bilingue |
| En-têtes de sécurité absents | Ajoutés (section 7) |
| Longueur minimale des mots de passe dans Supabase Auth : 6 caractères (réglage par défaut) | Passée à 12 par l'administratrice : la règle du module Sécurité est maintenant aussi imposée par Supabase lui-même |
| Méthode de test : un test d'attaque visait **tous** les messages (`id > 0`), bloqué par le garde-fou de l'assistant | Tests d'attaque limités à **une donnée de test** identifiée ; aucune vraie donnée touchée |
| Méthode de test : un script a cliqué sur le premier bouton d'envoi de la page, qui était « Se déconnecter » | Les scripts visent désormais le formulaire précis (`form.requestSubmit()`) |
| Compteur de visites : « ignorer les doublons » demandait un droit de **lecture** des visites pour le public | Droit non accordé ; ajout simple, le doublon refusé par la base (23505) est ignoré par le serveur |
| Construction du site impossible si la maintenance est active au moment d'une mise en ligne | Repère « à la demande » invisible (`connection()` dans `<Suspense>`) sur la page de maintenance, méthode indiquée par Next.js |

## 11. Limites connues et améliorations possibles

| Point | Situation | Amélioration possible |
|---|---|---|
| Protection contre les mots de passe ayant fuité (Supabase) | Indisponible sur l'offre gratuite (seul avertissement du Security Advisor) | Passer à l'offre Pro de Supabase, ou vérifier le mot de passe auprès de HaveIBeenPwned dans le module Sécurité |
| Double authentification (2FA) sur l'Admin | Non activée. Compensé par : mot de passe de 12 caractères minimum, ancien mot de passe revérifié, « déconnecter tous les appareils », limitation des essais par Supabase | Activer la 2FA de Supabase Auth (code sur téléphone) |
| Limite d'envois du formulaire de contact | Seulement le champ piège (choix validé : option A, suffisant pour un portfolio) | Limite par adresse e-mail (ex. : 3 messages / 10 min) si du spam apparaît |
| CSP partielle | Pas de restriction des scripts (voir section 7) | CSP stricte avec nonces, au prix de pages générées à chaque visite |
| Page 404 globale | Utilise l'option `globalNotFound`, encore marquée « expérimentale » par Next.js (documentée pour les sites à plusieurs mises en page racines) | Revoir à chaque mise à jour de Next.js |

# Mini rapport de sécurité

> Livrable de l'étape 13 du brief (test → résultat → correction). Ce rapport est complété au fil du projet.
> Tous les tests sont réalisés **uniquement sur ce projet**.

## 1. Règles RLS de la base Supabase (étape 9, 28/11/2026)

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

## 2. Formulaire de contact (étape 6)

| # | Test | Attendu | Résultat | Statut |
|---|---|---|---|---|
| 1 | Envoi vide | Erreurs affichées, pas d'envoi | 3 erreurs en français | ✅ |
| 2 | E-mail invalide (côté serveur, sans le navigateur) | Refusé | Refusé | ✅ |
| 3 | Message trop court (côté serveur) | Refusé | Refusé | ✅ |
| 4 | Code `<script>` dans le nom | Traité comme du texte | Accepté comme texte, jamais exécuté (React échappe l'affichage) | ✅ |
| 5 | Champ piège (honeypot) rempli | Ignoré en silence | Ignoré | ✅ |

## 3. Secrets

| # | Test | Résultat | Statut |
|---|---|---|---|
| 1 | `.env.local` exclu de Git | `git check-ignore` confirme l'exclusion | ✅ |
| 2 | Clé `service_role` utilisée dans le code | Jamais utilisée : seule la clé publique sert, la sécurité repose sur la RLS | ✅ |

## 4. Pages et projets masqués (étape 7)

| # | Test | Résultat | Statut |
|---|---|---|---|
| 1 | Adresse inconnue | Page 404 personnalisée | ✅ |
| 2 | Adresse d'un projet masqué | Page 404 ; le contenu du projet n'est jamais envoyé | ✅ |
| 3 | Première visite d'une adresse de projet inconnue en production | Code 200 + page 404 + balise `noindex` (fonctionnement documenté de Next.js 16), puis 404 aux visites suivantes | ⚠️ accepté |

## 5. Accès à l'espace Admin (étape 10)

Protection en trois verrous indépendants (défense en profondeur) :
1. `src/proxy.ts` : redirige toute page `/admin/*` sans session admin vers `/admin/login` ;
2. mise en page protégée : revérifie session + rôle `admin` côté serveur ;
3. RLS de la base : refuse toute écriture sans le rôle `admin`.

| # | Test | Attendu | Résultat | Statut |
|---|---|---|---|---|
| 1 | Ouvrir `/admin` sans être connecté | Redirection vers la connexion | Code 307 → `/admin/login` | ✅ |
| 2 | Ouvrir une autre adresse `/admin/...` sans être connecté | Redirection | Code 307 → `/admin/login` | ✅ |
| 3 | Connexion avec un e-mail inconnu / mauvais mot de passe | Message générique, sans indiquer ce qui est faux | « E-mail ou mot de passe incorrect. » | ✅ |
| 4 | Pages Admin indexables par Google ? | Non | Balise `noindex, nofollow` présente | ✅ |
| 5 | Compte valide mais sans le rôle `admin` | Refusé et déconnecté | Prévu dans le code (connexion + proxy) | ⏳ à tester |
| 6 | Essais répétés de mots de passe | Bloqués | Limitation automatique de Supabase Auth (message « Trop de tentatives ») | ✅ intégré |
| 7 | Mot de passe dans le code ou sur GitHub | Jamais | Aucun ; le rôle est donné par un script SQL sans mot de passe | ✅ |

| 8 | Connexion réelle de l'administratrice (local et en ligne) | Accès à `/admin` | Réussie, testée par Aissatou | ✅ |
| 9 | Déconnexion puis retour sur `/admin` | Redirection vers la connexion | Réussie, testée par Aissatou | ✅ |
| 10 | Inscriptions publiques | Désactivées | Option « Allow new users to sign up » désactivée dans Supabase | ✅ |

## 6. Modules de l'Admin et envoi de fichiers (étape 12)

Chaque Server Action de l'Admin commence par `requireAdmin()` (verrou n°4) : une Server Action est une adresse publique,
elle revérifie donc la session et le rôle `admin` avant toute écriture. La RLS vérifie ensuite une dernière fois.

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
| 20 | `robots.txt` et plan du site | `/admin` exclu, projets masqués absents | `Disallow: /admin` ; `sitemap.xml` = accueil + 7 projets publiés, le projet masqué n'y figure pas. (robots.txt n'est qu'une consigne : l'Admin reste protégé par la connexion) | ✅ |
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

## À compléter

- Tests des modules suivants (étape 12)
- Vérification qu'aucune clé n'apparaît sur GitHub ni dans le navigateur (étape 13)

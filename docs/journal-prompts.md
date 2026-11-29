# Journal des prompts

> Livrable de l'étape 17 du brief : les 10 prompts les plus réussis et 5 échecs (ou quasi-échecs), avec ce que j'en ai appris.
> Projet réalisé en *vibe coding* avec Claude (Claude Code), du cadrage à la mise en ligne.

## 1. Méthode de travail

### Le cycle suivi pour chaque étape

1. **Proposer** : Claude propose le prompt (et, si besoin, les modifications de fichiers `.md`), avec son avis objectif.
2. **Valider** : je relis, je pose mes questions, je demande des changements, puis je valide. Rien n'est lancé sans validation.
3. **Exécuter** : Claude lit d'abord les règles du projet (`REGLES_PROJET.md`, `REGLES_DESIGN.md`) et la documentation de Next.js 16.
4. **Vérifier** : lint, vérification des types, build, puis tests réels dans le navigateur (et sur le site en ligne à la fin).
5. **Expliquer** : ce qui a été fait, comment, pourquoi, et comment le tester (en langage simple).
6. **Enregistrer** : commit sur GitHub, mise en ligne automatique par Vercel.

### Les deux structures de prompt utilisées

**Structure en 6 parties (celle du brief)**, utilisée pour presque toutes les étapes :

| Partie | Rôle |
|---|---|
| Contexte | Où en est le projet, ce qui est déjà validé |
| Règles à lire | Les fichiers de référence à lire avant d'écrire du code |
| Objectif | Une seule chose à réaliser, clairement délimitée |
| Contraintes | Le « comment » : fichiers, données, comportements attendus |
| Critères d'acceptation | Des tests concrets qui prouvent que c'est réussi |
| Interdits | Ce qu'il ne faut surtout pas toucher ou ajouter |

Chaque prompt se termine par la même consigne : *« À la fin : explique ce que tu as changé, comment, pourquoi, et comment le tester. »*

**Méthode CREATE** (Contexte/Rôle, Requête, Exemples, Ajustements, Type de résultat, Extras), utilisée une fois pour la mise en page :
elle est utile quand on veut s'appuyer sur des **exemples visuels** (les maquettes de référence).

### Ce qui fait un bon prompt (leçons du projet)

- **Un seul objectif par prompt** : les gros modules ont été découpés (Projets en 4a et 4b).
- **Des critères d'acceptation vérifiables** : « un projet masqué n'apparaît pas », plutôt que « ça doit marcher ».
- **Des interdits explicites** : aucune couleur hors règles, ne pas toucher aux autres modules, aucune nouvelle bibliothèque sans accord.
- **Préparer la suite** : dès les premières sections, le contenu passait par des « props », prêtes à être branchées sur la base.
- **Ne jamais mettre de secret dans un prompt** : ni clé, ni mot de passe.

---

## 2. Les 10 prompts les plus réussis

> Les prompts sont reproduits tels qu'ils ont été validés (source : mon fichier de suivi des prompts).
> Seule la mise en forme a été ajoutée (tirets) ; le prompt 10, très long, est légèrement condensé (points 1, 3 et 7).

### Prompt 1 : initialiser le projet (étape 4)

```text
Contexte : Phase B, étape 4. Le dépôt contient CADRAGE.md, REGLES_DESIGN.md, REGLES_PROJET.md et .gitignore, déjà poussés sur GitHub.
Règles à lire : lis d'abord REGLES_PROJET.md et REGLES_DESIGN.md.
Objectif : initialise le projet Next.js et sa configuration de base, sans créer aucune page de contenu.
Contraintes :
- Next.js (App Router) + TypeScript + Tailwind CSS + ESLint, dossier src/, dans le dossier actuel, sans écraser les fichiers existants.
- Installe et initialise shadcn/ui et lucide-react.
- Définis toutes les couleurs de REGLES_DESIGN.md (section 2) comme tokens CSS, en mode clair et sombre, et relie-les à Tailwind et shadcn/ui.
- Charge Playfair Display (titres) et Poppins (texte) avec next/font/google, avec les graisses autorisées uniquement.
- Applique la typographie de base (tailles, hauteurs de ligne) de la section 3.
Critères d'acceptation :
- npm run dev démarre sans erreur et la page affiche un écran de test avec un titre, un texte et un bouton, aux bonnes couleurs et dans les bonnes polices.
- Le passage clair/sombre fonctionne sur cet écran de test.
- npm run build réussit.
Interdits : aucune couleur ni police hors REGLES_DESIGN.md ; aucune page de contenu (Hero, Projets…) ; aucune autre bibliothèque que celles citées ; ne modifie pas les fichiers .md.
À la fin : explique ce que tu as changé, comment, pourquoi, et comment le tester.
```

**Pourquoi il est réussi** : il pose les fondations sans rien construire de plus. Les couleurs et les polices deviennent des
« tokens » (variables) : tout le site les a ensuite réutilisées, et le module Apparence a pu les changer sans toucher au code.
**Résultat** : écran de test conforme, mode sombre fonctionnel, build réussi.

### Prompt 2 : la mise en page globale, méthode CREATE (étape 5)

```text
C — Rôle : tu es un développeur front-end senior spécialisé en Next.js, Tailwind CSS et accessibilité, qui applique strictement un design system.
R — Demande : lis REGLES_DESIGN.md et REGLES_PROJET.md, puis crée la mise en page globale du site public : en-tête avec navigation fixe, pied de page, conteneur de section, et composant de carte projet. Aucune section de contenu (Hero, Projets…) pour l'instant.
E — Exemples : navigation inspirée de la maquette « Sulfath » (nom à gauche, liens au centre, actions à droite) ; cartes inspirées de la maquette « Maria » (coins arrondis 16 px, fond carte, bordure fine) ; carte projet = image 4:3 → badge domaine → titre → description courte → outils → liens.
A — Ajustements :
- En-tête fixe, fond translucide avec léger flou (seul endroit où l'effet verre est autorisé) ; liens d'ancrage vers les futures sections (Accueil, À propos, Compétences, Projets, Parcours, Contact) ; sélecteur de langue FR/EN (visuel seulement, la traduction viendra plus tard) et bouton clair/sombre existant.
- Sur mobile (< 1024 px) : menu hamburger qui ouvre un panneau plein écran, fermeture avec la touche Échap, focus gardé dans le panneau.
- Lien « Aller au contenu » en premier élément, visible au focus.
- Pied de page : fond couleur secondaire, liens de navigation, emplacement des réseaux sociaux, copyright avec l'année automatique.
- Conteneur : largeur max 1200 px, marges 16/32/48 px, espace entre sections 64/96 px.
- Textes provisoires en dur pour l'instant, clairement marqués « provisoire » (ils viendront de la base et des fichiers de traduction plus tard).
T — Type de résultat : composants dans src/components/site/ (Header.tsx, MobileMenu.tsx, Footer.tsx, Section.tsx, ProjectCard.tsx), intégrés au layout ; l'écran de test est remplacé par une page de démonstration qui montre 3 cartes projet fictives.
E — Extras / interdits : aucune couleur, police ou bibliothèque hors règles ; ne modifie pas les fichiers .md ; npm run lint et npm run build doivent réussir ; vérifie le rendu sur mobile (375 px) et ordinateur (1280 px), en clair et en sombre. À la fin, explique ce que tu as changé, comment, pourquoi, et comment le tester.
```

**Pourquoi il est réussi** : les **exemples** tirés des maquettes de référence ont donné une direction visuelle précise, et
l'accessibilité (clavier, Échap, lien d'évitement) était demandée dès le départ, pas ajoutée à la fin.
**Résultat** : en-tête, menu mobile, pied de page et carte projet réutilisés jusqu'à la fin du projet.

### Prompt 3 : la section Hero (étape 6)

```text
Contexte : Phase B, étape 6, première section. La mise en page globale (en-tête, pied de page, Section, ProjectCard) est terminée et validée.
Règles à lire : lis d'abord REGLES_DESIGN.md et REGLES_PROJET.md.
Objectif : crée la section Hero du site public, dans src/components/site/sections/Hero.tsx, et affiche-la en haut de la page d'accueil à la place du bloc « Démonstration ».
Contraintes :
- Contenu : petit surtitre (titre professionnel), nom, grand titre avec un mot en italique couleur d'accent, phrase d'accroche, deux boutons (« Voir mes projets » → #projets en bouton principal, « Me contacter » → #contact en bouton secondaire), photo.
- Le composant reçoit tout son contenu par des props (nom, titre, accroche, mot mis en valeur, photo, texte alternatif), pour être branché facilement à la base de données à l'étape 9. Pour l'instant, le contenu provisoire est passé depuis la page.
- Disposition inspirée de la maquette Sulfath : texte à gauche, photo à droite sur ordinateur ; photo au-dessus du texte sur mobile.
- Photo en forme d'arche (haut arrondi, REGLES_DESIGN.md section 6), avec next/image, chargée en priorité (c'est l'image la plus importante pour la performance). Tant qu'il n'y a pas de photo, afficher un emplacement rose poudré avec les initiales.
- Section id="accueil", un seul h1 sur la page.
- Animation d'apparition douce (fondu + léger glissement, 300 ms maximum), désactivée si « réduire les animations » est activé.
Critères d'acceptation :
- Rendu conforme sur mobile (375 px) et ordinateur (1280 px), en clair et en sombre.
- Les deux boutons mènent bien aux ancres.
- npm run lint et npm run build réussissent.
Interdits : ne modifie pas les autres composants ni les fichiers .md ; aucune couleur, police ou bibliothèque hors règles ; pas d'illustration décorative (feuillages, formes).
À la fin : explique ce que tu as changé, comment, pourquoi, et comment le tester.
```

**Pourquoi il est réussi** : la consigne « tout le contenu arrive par des props » a rendu le branchement sur Supabase (étape 9)
presque automatique. Il pense aussi à la performance (photo prioritaire) et à l'accessibilité (un seul h1, animations réduites).
**Résultat** : section reprise telle quelle jusqu'à la fin ; le contenu se modifie aujourd'hui depuis le module Profil.

### Prompt 4 : la section Projets (étape 6)

```text
Contexte : Phase B, étape 6, quatrième section. Hero, À propos et Compétences validés. Le composant ProjectCard existe déjà (étape 5).
Règles à lire : lis d'abord REGLES_DESIGN.md et REGLES_PROJET.md.
Objectif : crée la section Projets dans src/components/site/sections/Projects.tsx, à la place de la section de démonstration actuelle.
Contraintes :
- Section id="projets", titre h2 avec un mot en italique couleur d'accent (« Mes projets »), courte phrase d'introduction.
- Le composant reçoit une liste de projets par des props, avec les champs prévus pour la table projets : slug, titre, domaine, description courte, outils, image de couverture et texte alternatif, lien vidéo, lien démo, publié, phare, ordre d'affichage.
- Le composant n'affiche que les projets publiés, triés par ordre d'affichage.
- D'abord les projets phares (cartes grand format, 1 / 2 / 3 colonnes selon l'écran, badge discret « Projet phare »), puis un sous-titre h3 « Autres projets » avec les autres en version compacte (ajouter une variante compact à ProjectCard : image plus petite, description sur 2 lignes maximum). Si aucun « autre projet » n'est publié, le sous-titre n'apparaît pas.
- Chaque carte mène à la future page détail /projets/[slug] (créée à l'étape 7).
- Images : emplacement rose poudré tant qu'il n'y a pas d'image (les vraies images seront envoyées depuis l'Admin).
- Apparition douce avec le composant Reveal.
Critères d'acceptation : un projet marqué « non publié » dans les données provisoires n'apparaît pas ; rendu conforme sur mobile (375 px) et ordinateur (1280 px), en clair et en sombre ; npm run lint et npm run build réussissent.
Interdits : ne crée pas encore la page détail ; ne modifie pas les autres sections ni les fichiers .md ; aucune couleur, police ou bibliothèque hors règles.
À la fin : explique ce que tu as changé, comment, pourquoi, et comment le tester.
```

**Pourquoi il est réussi** : il **réutilise** un composant existant (ProjectCard) au lieu d'en créer un nouveau, et il intègre
dès maintenant la règle du brief « un projet masqué n'apparaît jamais », avec un critère pour la vérifier.
**Résultat** : section validée ; après test, j'ai demandé un ajustement : un clic n'importe où sur la carte ouvre l'étude de cas.

### Prompt 5 : brancher le site sur Supabase (étape 9)

```text
Contexte : Phase C, étape 9. La base Supabase est créée et remplie (schéma dans docs/schema-base-de-donnees.md). Le site lit encore src/lib/demo-content.ts.
Règles à lire : lis d'abord REGLES_PROJET.md et REGLES_DESIGN.md.
Objectif : remplacer le contenu provisoire par des données lues dans Supabase, sans changer l'apparence du site.
Contraintes :
- Installe @supabase/supabase-js et @supabase/ssr ; crée la connexion dans src/lib/supabase/ (client serveur et client navigateur).
- Clés uniquement dans les variables d'environnement (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY), jamais dans le code ; crée .env.example.
- Fonctions de lecture dans src/lib/data/ : profil, sections, centres d'intérêt, langues, compétences, projets (publiés uniquement), expériences, liens sociaux, SEO. Elles transforment les colonnes de la base (titre_fr…) dans le format attendu par les composants existants.
- Mise en cache des lectures (use cache + étiquettes), pour que le site reste rapide ; les étiquettes serviront à rafraîchir le site après chaque modification dans l'Admin (étape 12).
- Le formulaire de contact enregistre les messages dans la table messages.
- Le titre et la description de l'onglet viennent de la table seo.
- Supprime src/lib/demo-content.ts une fois tout branché.
- Messages d'erreur sans détail technique ; si la base est injoignable, le site affiche une page d'erreur propre.
Critères d'acceptation : le site s'affiche à l'identique ; modifier une valeur dans Supabase change le site ; le projet masqué reste invisible avec la clé publique (test RLS) ; un message envoyé apparaît dans la table messages ; aucune clé n'apparaît dans le code ni sur GitHub ; npm run lint et npm run build réussissent.
Interdits : ne pas utiliser la clé service_role ; ne pas modifier l'apparence ni les fichiers .md (sauf l'ajout des deux paquets Supabase dans REGLES_PROJET.md) ; aucune autre bibliothèque.
À la fin : explique ce que tu as changé, comment, pourquoi, et comment le tester.
```

**Pourquoi il est réussi** : l'objectif « sans changer l'apparence » donne un test simple (le site doit être identique), la mise en
cache est prévue dès le départ (vitesse), et la sécurité est encadrée (jamais la clé `service_role`, test de la RLS).
**Résultat** : site identique, mais lu dans la base ; le projet masqué reste invisible même en interrogeant directement la base.

### Prompt 6 : connexion et protection de l'Admin (étape 10)

```text
Contexte : Phase C, étape 10. Le site lit Supabase ; la RLS autorise l'écriture uniquement au rôle admin (app_metadata.role). Les clients Supabase existent dans src/lib/supabase/.
Règles à lire : lis d'abord REGLES_PROJET.md et REGLES_DESIGN.md.
Objectif : créer la connexion de l'administratrice et protéger toutes les pages /admin.
Contraintes :
- Page /admin/login : e-mail, mot de passe (avec bouton afficher / masquer), bouton « Se connecter », au design du site (carte centrée, mêmes couleurs et polices, mode sombre). Validation Zod côté formulaire et côté serveur ; connexion par une Server Action avec Supabase Auth.
- Message d'erreur unique et générique (« E-mail ou mot de passe incorrect ») : ne jamais indiquer si l'e-mail existe.
- src/proxy.ts : rafraîchit la session Supabase et redirige toute page /admin/* (sauf /admin/login) vers la connexion si l'utilisatrice n'est pas connectée ; une administratrice déjà connectée qui ouvre /admin/login est envoyée vers /admin.
- Mise en page /admin : revérifie côté serveur la connexion et le rôle admin ; sinon déconnexion et redirection. Les pages Admin ne sont jamais indexées par les moteurs de recherche (noindex).
- Page d'accueil /admin provisoire (« Bonjour Aissatou » + bouton « Se déconnecter ») ; le vrai tableau de bord viendra à l'étape 11.
- Bouton de déconnexion fonctionnel (Server Action).
- Fournir la commande SQL qui donne le rôle admin à un compte (sans mot de passe dans le code ni dans le prompt).
Critères d'acceptation : /admin sans connexion redirige vers /admin/login ; un mauvais mot de passe affiche le message générique ; une connexion correcte mène à /admin ; « Se déconnecter » ramène à la connexion et /admin redevient inaccessible ; aucun mot de passe ni clé dans le code ; npm run lint et npm run build réussissent.
Interdits : ne pas utiliser la clé service_role ; ne pas modifier le site public ni les fichiers .md (sauf middleware.ts → proxy.ts dans REGLES_PROJET.md) ; aucune nouvelle bibliothèque ; ne jamais enregistrer ni afficher de mot de passe.
À la fin : explique ce que tu as changé, comment, pourquoi, et comment le tester.
```

**Pourquoi il est réussi** : il construit une **défense en profondeur** (proxy + mise en page + RLS, puis `requireAdmin` à l'étape 12) :
si un verrou cède, les autres tiennent. Il pense aussi aux détails qui comptent en sécurité (message d'erreur générique, `noindex`).
**Résultat** : les 4 verrous de l'Admin, tous testés dans le rapport de sécurité (y compris avec un compte sans le rôle admin).

### Prompt 7 : le module Profil et Hero, et les briques réutilisables (étape 12, module 1)

```text
Contexte : Phase C, étape 12, module 1/11. L'Admin (menu, tableau de bord) fonctionne ; la page /admin/profil est « en construction ». Le site lit la table profil avec l'étiquette de cache profil.
Règles à lire : lis d'abord REGLES_DESIGN.md et REGLES_PROJET.md.
Objectif : créer le module Profil et Hero, et les briques réutilisables des modules suivants.
Contraintes :
- Briques réutilisables dans src/components/admin/forms/ : champ texte, zone de texte, champ bilingue FR/EN (côte à côte sur ordinateur, empilé sur mobile, FR obligatoire), message de succès / erreur, envoi d'image (aperçu, JPG/PNG/WebP, 2 Mo maximum).
- Fonction requireAdmin() appelée au début de chaque Server Action de l'Admin : revérifie la session et le rôle admin, sinon refuse.
- Formulaire /admin/profil : nom, titre, accroche, mot mis en valeur, présentation courte (bilingues sauf le nom), photo et texte alternatif bilingue ; aperçu en direct de l'accroche avec le mot en italique ; avertissement si le mot n'est pas dans l'accroche.
- Validation par un schéma Zod unique (formulaire + serveur), avec les mêmes limites de longueur que la base.
- Photo : envoi dans le bucket medias (dossier profil/), type vérifié côté serveur par le contenu du fichier, ancienne photo supprimée après remplacement.
- Après enregistrement : updateTag("profil") pour que le site public se mette à jour immédiatement ; message « Profil mis à jour ».
- Messages d'erreur sans aucun détail technique.
Critères d'acceptation : modifier l'accroche dans l'Admin change le Hero du site immédiatement ; une photo JPG de moins de 2 Mo s'affiche sur le site ; un fichier de plus de 2 Mo ou un faux fichier image sont refusés avec un message clair ; un champ français vide est refusé ; rendu conforme sur mobile et ordinateur, en clair et en sombre ; npm run lint et npm run build réussissent.
Interdits : ne modifie pas les autres modules ni le site public (sauf l'affichage de la photo envoyée) ; aucune nouvelle bibliothèque ; aucune couleur ou police hors règles ; ne jamais utiliser la clé service_role.
À la fin : explique ce que tu as changé, comment, pourquoi, et comment le tester.
```

**Pourquoi il est réussi** : en demandant les **briques réutilisables** dès le premier module, les 10 modules suivants ont été plus
rapides et plus cohérents. La vérification du **vrai contenu** des fichiers (et pas seulement de leur nom) a protégé tous les envois.
**Résultat** : un faux fichier image (programme renommé en `.jpg`) est refusé par le serveur ; le site se met à jour aussitôt.

### Prompt 8 : le module Projets, découpé en deux parties (étape 12, module 4a)

```text
Contexte : Phase C, étape 12, module 4/11 (partie a). Les modules Profil, À propos et Compétences sont terminés ; les briques réutilisables existent (champs bilingues, envoi d'image, confirmation, ↑ ↓, runAdminAction, moveRow).
Règles à lire : lis d'abord REGLES_DESIGN.md, REGLES_PROJET.md et la section 4 de CADRAGE.md.
Objectif : créer la liste des projets et la fiche projet (sans la galerie, qui fera l'objet de la partie b).
Contraintes :
- /admin/projets : titre et introduction de la section (table sections, clé projets) ; liste de tous les projets (publiés et masqués) avec miniature, titre, domaine, badges Publié / Masqué / Phare, interrupteurs rapides Publié et Phare, ↑ ↓, Modifier, Voir sur le site (si publié), Supprimer ; bouton « Nouveau projet ».
- /admin/projets/nouveau et /admin/projets/[id] : fiche avec les blocs Carte, Adresse (slug), Image de couverture, Étude de cas, Démarche (étapes CRUD + ↑ ↓, table projet_etapes), Publication.
- Slug proposé automatiquement depuis le titre (sans accents, minuscules, tirets), modifiable, vérifié (format + unicité) ; avertissement si on modifie le slug d'un projet existant.
- Outils saisis comme une liste (séparés par des virgules) ; liens vidéo / démo en https:// uniquement.
- Image de couverture : envoi dans medias/projets/ avec la vérification de signature existante ; ancienne image supprimée après remplacement.
- Suppression d'un projet : confirmation indiquant que les étapes et images seront supprimées ; suppression des fichiers du stockage.
- Nouveau projet masqué par défaut ; schémas Zod uniques ; chaque action via runAdminAction ; updateTag("projets") et updateTag("sections") après chaque modification.
Critères d'acceptation : créer un projet masqué → absent du site ; le publier → présent sur le site et sa page /projets/[slug] fonctionne ; le passer en phare → il monte dans les projets phares ; ajouter et réordonner ses étapes → visible dans l'étude de cas ; un slug déjà utilisé ou mal formé est refusé ; la suppression retire le projet du site et ses fichiers du stockage ; mobile et ordinateur, clair et sombre ; npm run lint et npm run build réussissent.
Interdits : ne pas créer la galerie (partie b) ; ne pas modifier les autres modules ni le site public ; aucune nouvelle bibliothèque ; aucune couleur, police ou icône hors règles.
À la fin : explique ce que tu as changé, comment, pourquoi, et comment le tester.
```

**Pourquoi il est réussi** : c'était le module le plus lourd ; le **découper** (4a : fiche, 4b : galerie) a permis de tester chaque
partie à fond. Les règles métier sont pensées pour l'utilisatrice (nouveau projet masqué par défaut, avertissement si le slug change).
**Résultat** : création, publication, mise en avant, étapes et suppression testées de bout en bout, fichiers du stockage compris.

### Prompt 9 : le module Apparence (étape 12, module 8)

```text
Contexte : Phase C, étape 12, module 8/11. La table apparence existe (valeurs autorisées imposées par la base) ; les couleurs du site sont des tokens CSS dans globals.css, les polices sont chargées avec next/font dans layout.tsx.
Règles à lire : lis d'abord REGLES_DESIGN.md (sections 2 et 3) et REGLES_PROJET.md.
Objectif : créer le module Apparence (/admin/apparence) et faire en sorte que le site applique ces choix.
Contraintes :
- Compléter REGLES_DESIGN.md (section 2) avec les trois teintes de chaque variante validées : Bordeaux #7A2E3E / #A8475C / #E39AAA ; Prune #5E2A4A / #8A4675 / #D9A1C7 ; Framboise #8E2C48 / #B03A5E / #F09AB2.
- Site : la mise en page racine lit apparence (cache, étiquette apparence) et pose data-couleur, data-police-titres, data-police-texte sur <html> ; globals.css redéfinit --primary, --highlight, --ring (clair et sombre) par variante ; les 4 polices autorisées sont déclarées avec next/font (seules celles utilisées sont préchargées).
- Thème par défaut (systeme / clair / sombre) appliqué par le script de thème quand le visiteur n'a pas encore choisi.
- Admin : choix par cartes (couleur avec pastilles, polices avec un exemple de texte écrit dans la police, thème), aperçu en direct clair et sombre avant d'enregistrer, bouton « Revenir aux réglages d'origine ».
- Validation Zod (formulaire + serveur) limitée aux valeurs autorisées ; action via runAdminAction ; updateTag("apparence").
Critères d'acceptation : passer à « Prune » change le bouton principal et les mots en italique du site (clair et sombre) ; passer à « Fraunces » / « Inter » change les polices du site ; « Toujours sombre » affiche le site en sombre pour un nouveau visiteur ; une valeur non autorisée envoyée au serveur est refusée ; contrastes conformes ; npm run lint et npm run build réussissent ; Lighthouse ne se dégrade pas.
Interdits : aucune couleur ni police hors de la liste autorisée ; aucune nouvelle bibliothèque ; ne modifie pas les autres modules de l'Admin.
À la fin : explique ce que tu as changé, comment, pourquoi, et comment le tester.
```

**Pourquoi il est réussi** : il concilie deux exigences opposées (« tout est modifiable » et « le design reste cohérent ») en limitant
les choix à des **variantes validées à l'avance**, vérifiées à trois niveaux (formulaire, serveur, base de données).
**Résultat** : couleur, polices et thème modifiables sans code ; une valeur interdite envoyée directement au serveur est refusée.

### Prompt 10 : le rapport de sécurité final (étape 13)

```text
Étape 13 : rapport de sécurité final
Lis REGLES_PROJET.md (section 4) et docs/rapport-securite.md avant de commencer. Tous les tests portent uniquement sur ce projet ; aucun test ne supprime ou ne modifie de vraies données.
1. Secrets : rechercher dans tout l'historique GitHub (tous les commits) des clés secrètes, des mots de passe ou des fichiers .env ; rechercher dans le code envoyé au navigateur la présence d'une clé secrète ; expliquer pourquoi la clé publique y est normale : elle est protégée par la RLS.
2. Dépendances : lancer npm audit et expliquer le résultat en langage simple.
3. En-têtes de sécurité : les ajouter dans next.config.ts (anti-clickjacking, type des fichiers, informations envoyées aux autres sites, caméra / micro / géolocalisation désactivés, CSP légère : object-src, form-action, base-uri). Ensuite, vérifier que rien n'est cassé : vidéo YouTube, images Supabase, thème, Admin.
4. Revérification sur le site en ligne : Admin sans session (redirection), lecture des messages avec la clé publique (refusée), action Admin sans session (refusée), page d'un projet masqué (404).
5. Supabase Security Advisor : Aissatou lance l'outil d'audit intégré à Supabase et me transmet le résultat. Je l'explique et je corrige si besoin.
6. Compte sans le rôle admin : Aissatou crée un compte de test dans Supabase, avec un mot de passe qu'elle choisit, et essaie de se connecter à l'Admin. Le résultat attendu est un refus avec déconnexion. Elle supprime ensuite le compte de test.
7. Finaliser le rapport : une synthèse en tête ; les tableaux réparés ; une section « Limites connues et améliorations possibles », honnête.
8. Corriger les 3 écarts de REGLES_PROJET.md, avec ta validation avant l'enregistrement.
```

**Pourquoi il est réussi** : il encadre les tests d'attaque (« aucun test ne supprime de vraies données »), répartit clairement les rôles
(ce que l'IA fait, ce que je fais moi-même, comme les tests avec mot de passe) et exige l'**honnêteté sur les limites**.
**Résultat** : 74 tests de sécurité réussis sur 74, aucune clé dans l'historique ni dans le navigateur, 0 faille dans les dépendances.

---

## 3. Les 5 échecs (ou quasi-échecs) et ce qu'ils m'ont appris

> Constat honnête : ces échecs viennent surtout de l'**exécution** et des **vérifications**, pas de la rédaction des prompts.
> C'est une leçon importante du *vibe coding* : un bon prompt ne dispense jamais de vérifier le résultat.

### Échec 1 : les variables d'environnement refusées par Vercel

- **Ce qui s'est passé** : au premier déploiement, les clés Supabase saisies dans Vercel n'étaient pas prises en compte. Je les avais
  enregistrées avec le type « Secret », et Vercel affichait un avertissement « Keep this value private ».
- **Pourquoi** : les variables qui commencent par `NEXT_PUBLIC_` sont **publiques par nature** (elles peuvent être lues par le navigateur).
  Le type « Secret » est incompatible avec elles.
- **Correction** : type « Config » pour ces deux variables, puis redéploiement. Plus tard, le rapport de sécurité a confirmé qu'aucune clé
  **secrète** n'est utilisée par le site.
- **Leçon** : comprendre la différence entre une clé **publique** (protégée par les règles RLS de la base) et une clé **secrète**
  (qui contourne ces règles et ne doit jamais quitter le serveur).

### Échec 2 : le menu mobile transparent

- **Ce qui s'est passé** : le menu mobile s'ouvrait, mais on voyait la page au travers ; il ne couvrait pas tout l'écran.
- **Pourquoi** : l'effet « verre » de l'en-tête (flou d'arrière-plan, `backdrop-filter`) crée un nouveau repère d'affichage :
  un élément « fixe » placé à l'intérieur ne peut plus couvrir tout l'écran.
- **Correction** : le panneau du menu est rendu directement dans la page (« portail » React), en dehors de l'en-tête.
- **Leçon** : toujours tester sur mobile, et pas seulement sur ordinateur ; un effet visuel peut casser un comportement ailleurs.

### Échec 3 : le script de test qui m'a déconnectée de l'Admin

- **Ce qui s'est passé** : pendant les tests du module SEO, le script de l'IA devait cliquer sur « Enregistrer ». Il a cliqué sur le
  **premier bouton d'envoi** de la page, qui était « Se déconnecter » dans le menu. J'ai dû me reconnecter (rien n'avait été modifié).
- **Pourquoi** : la consigne de test visait « le premier bouton trouvé » au lieu du bouton précis du formulaire.
- **Correction** : les tests suivants envoient directement le formulaire visé (`form.requestSubmit()`).
- **Leçon** : une instruction trop vague (« le premier bouton ») produit des résultats inattendus ; il faut toujours désigner
  l'élément exact. C'est vrai pour le code comme pour les prompts.

### Échec 4 : le test d'attaque bloqué par le garde-fou de l'IA

- **Ce qui s'est passé** : pour prouver que la suppression des messages est interdite au public, le test essayait de supprimer
  **tous** les messages. Le système de sécurité de l'assistant a bloqué la commande.
- **Pourquoi** : si la protection avait eu une faille, le test aurait effacé un vrai message reçu d'un visiteur.
- **Correction** : le test a été refait sur **un seul message de test**, identifié par son numéro. Il a bien été refusé (code 401).
- **Leçon** : un test de sécurité doit être limité à des données de test ; « tester » ne doit jamais pouvoir détruire de vraies données.

### Échec 5 : le bouton « EN » qui menait à une page 404

- **Ce qui s'est passé** : après la mise en place du site bilingue, tous les tests étaient bons. C'est le **rapport Lighthouse** qui a
  révélé que, sur la page d'accueil française, le bouton « EN » menait à `/en/index`, une page 404.
- **Pourquoi** : Next.js nomme en interne la page d'accueil préparée à l'avance « /index ». Les tests précédents partaient tous
  d'une page projet, où le problème n'existait pas.
- **Correction** : la fonction qui calcule l'adresse dans l'autre langue retire « /index » ; vérifié dans le code préparé et sur le site en ligne.
- **Leçon** : tester **tous les points de départ** (et pas seulement un exemple) ; un outil de mesure comme Lighthouse peut aussi
  trouver des bugs fonctionnels.

---

## 4. Bilan

- **Ce qui a le mieux marché** : valider chaque prompt avant de le lancer, des critères d'acceptation concrets, et des tests réels
  après chaque étape (navigateur, site en ligne, attaques simulées).
- **Ce que je referais différemment** : prévoir dès le départ une liste de tests « points de départ » (accueil, page projet, 404, mobile)
  à rejouer après chaque grosse modification.
- **Ce que j'ai appris** : le *vibe coding* ne remplace pas la compréhension. Il faut savoir ce que l'on demande, pourquoi, et comment
  vérifier le résultat. L'IA propose et exécute ; c'est moi qui décide et qui valide.

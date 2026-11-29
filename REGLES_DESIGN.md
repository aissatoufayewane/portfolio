# REGLES_DESIGN.md

> **Statut : validé par Aissatou le 28/11/2026.** Toute modification doit être validée par elle.
> Ce fichier définit l'identité visuelle complète du portfolio. L'IA doit le lire avant de produire la moindre interface et le respecter à chaque génération, pour le site public comme pour l'espace Admin.

---

## 1. Identité et ambiance

- **Nom du portfolio** : Aissatou FAYE
- **Public visé** : recruteurs et responsables d'agences digitales, de PME, de startups et d'ONG ; futurs clients en freelance.
- **3 mots qui décrivent l'ambiance** : élégant, chaleureux, structuré.
- **Inspirations** (maquettes de référence du dossier `References`) :
  1. *Portfolio « Sulfath, Digital Marketer »* : structure claire des sections (Hero, À propos, Projets, Process, Contact), titres en serif avec un mot en italique.
  2. *Page « Maria, psychologue »* : cartes en grille « bento », coins arrondis, ambiance douce et rassurante.
  3. *« ADHD Planner »* : association serif + sans-serif, palette bordeaux et rose, interface lisible avec menu latéral (modèle pour l'Admin).
- **Ce que je ne veux surtout pas** : un site trop chargé, des effets « liquid glass » partout, des couleurs criardes ou fluo, des décorations (feuillages, papillons) qui n'apportent pas d'information, du texte peu lisible sur un fond transparent.

## 2. Couleurs (codes hexadécimaux)

Toutes les couleurs sont définies comme variables (tokens) dans Tailwind. **Aucune couleur hors de cette liste n'est autorisée.**

| Rôle | Mode clair | Mode sombre |
|---|---|---|
| Couleur principale (titres forts, bouton principal) | `#7A2E3E` bordeaux | `#F3E9EB` rose très clair |
| Couleur secondaire (fonds doux, badges, zones image) | `#F1DAE0` rose poudré | `#3F2830` prune foncé |
| Couleur d'accent (liens, mots mis en valeur, focus) | `#A8475C` | `#E39AAA` |
| Fond de page | `#F8F1F2` | `#1C1316` |
| Fond des cartes | `#FFFFFF` | `#2A1D21` |
| Bordures et séparateurs | `#EBDCE0` | `#3A282D` |
| Texte principal | `#2E1F23` | `#F3E9EB` |
| Texte secondaire | `#6E5A60` | `#BBA5AB` |
| Texte sur bouton principal | `#FFFFFF` | `#1C1316` |
| Succès | `#2F7D5B` | `#6FCF97` |
| Erreur | `#B3261E` | `#F2B8B5` |
| Avertissement | `#A15C07` | `#F5C26B` |

- **Règle de contraste** : le texte doit rester lisible sur chaque fond. Toute association texte/fond respecte au minimum le niveau WCAG AA (4,5:1 pour le texte courant, 3:1 pour les grands titres et les icônes).
- **Mode sombre** : ce n'est pas une inversion. Le fond est un prune très foncé (jamais du noir pur), l'accent est éclairci pour garder le contraste, et le bouton principal passe en clair sur fond sombre.
- **Choix depuis l'Admin (module Apparence)** : seules ces 3 variantes sont autorisées. Chacune définit la couleur principale, l'accent (mode clair) et l'accent éclairci (mode sombre) ; fonds, rose poudré et textes restent identiques. Contrastes vérifiés (WCAG AA) — teintes validées par Aissatou le 28/11/2026 :

  | Variante | Principale (clair) | Accent (clair) | Accent (sombre) |
  |---|---|---|---|
  | Bordeaux (par défaut) | `#7A2E3E` | `#A8475C` (5,6:1) | `#E39AAA` (8,1:1) |
  | Prune | `#5E2A4A` | `#8A4675` (5,8:1) | `#D9A1C7` (8,5:1) |
  | Framboise | `#8E2C48` | `#B03A5E` (5,2:1) | `#F09AB2` (8,6:1) |

## 3. Typographie

- **Police des titres** : Playfair Display (serif élégante), chargée via `next/font/google`.
- **Police du texte** : Poppins (sans-serif lisible et ronde).
- **Polices autorisées depuis l'Admin** : titres = Playfair Display ou Fraunces ; texte = Poppins ou Inter. Aucune autre police.
- **Tailles** (mobile → ordinateur) :
  - Titre 1 : 36 px → 56 px
  - Titre 2 : 28 px → 40 px
  - Titre 3 : 20 px → 24 px
  - Texte : 16 px → 18 px
  - Petit texte : 14 px (jamais en dessous de 12 px)
- **Graisses autorisées** : 400 (normal) et 500 (moyen) pour le texte ; 500 et 600 pour les titres. L'italique est réservé à un mot mis en valeur dans les grands titres.
- **Hauteur de ligne** : 1,6 pour le texte, 1,2 pour les titres.
- **Longueur maximale d'une ligne** : 70 caractères environ (`max-w-prose`).
- **Petits surtitres** (ex. : « RÉFÉRENTE DIGITALE ») : 12–13 px, majuscules, espacement des lettres élargi, couleur d'accent.

## 4. Espacements et grille

- **Unité d'espacement de base** : 8 px. Tous les espacements sont des multiples de 8 (8, 16, 24, 32, 48, 64, 96).
- **Largeur maximale du contenu** : 1200 px, centré.
- **Marges latérales** : 16 px sur mobile, 32 px sur tablette, 48 px sur ordinateur.
- **Espace entre deux sections** : 64 px sur mobile, 96 px sur ordinateur.
- **Grille** : 4 colonnes sur mobile, 8 sur tablette, 12 sur ordinateur ; gouttière de 16 px (mobile) à 24 px (ordinateur).
- **Points de rupture** : mobile < 640 px ; tablette 640–1023 px ; ordinateur ≥ 1024 px ; grand écran ≥ 1280 px. Conception « mobile d'abord ».

## 5. Composants

- **Boutons** (forme pilule, hauteur 44 px minimum pour le toucher) :
  - *Principal* : fond couleur principale, texte blanc (clair) ou foncé (sombre).
  - *Secondaire* : fond transparent, bordure 1 px couleur principale, texte couleur principale.
  - *Texte* : sans fond ni bordure, couleur d'accent, souligné au survol.
  - *États* : survol = teinte légèrement plus foncée (clair) ou plus claire (sombre) ; clic = légère réduction (échelle 0,98) ; désactivé = opacité 50 % et curseur interdit ; focus = anneau visible 2 px couleur d'accent.
- **Cartes de projet** : fond carte, bordure 1 px, coins arrondis 16 px, ombre très légère (au survol seulement, la carte remonte de 2 px). Structure : image de couverture → domaine (petit badge) → titre → description courte → outils → liens.
- **Cartes « bento »** (À propos, Compétences) : mêmes coins arrondis 16 px, fond carte, padding 24 px.
- **Formulaires** : étiquette toujours visible au-dessus du champ (jamais seulement un texte indicatif) ; champs de 44 px de haut, coins arrondis 12 px, bordure 1 px ; focus = bordure et anneau couleur d'accent ; message d'erreur en couleur erreur, sous le champ, avec une icône.
- **Navigation** : barre fixe en haut, fond légèrement translucide avec flou léger (seule utilisation de l'effet « verre » sur le site) ; sur mobile, menu hamburger qui ouvre un panneau plein écran ; sélecteur de langue FR / EN et bouton clair/sombre toujours accessibles.
- **Pied de page** : fond couleur secondaire, liens de navigation, réseaux sociaux, mention de copyright.
- **Admin** : menu latéral à gauche (replié en menu hamburger sur mobile), mêmes couleurs, polices et composants que le site public.

## 6. Images et icônes

- **Style des images** : photos réelles et visuels de projets (mockups) ; pas d'illustrations décoratives ajoutées.
- **Photo de profil** :
  - *ordinateur (1024 px et plus)* : forme en arche (haut arrondi), comme dans la maquette validée ;
  - *téléphone et tablette* : photo à droite, qui s'efface doucement vers la gauche et vers le bas dans la couleur de fond du site (fondu progressif, en clair comme en sombre), avec le mot « Portfolio » en filigrane très pâle au-dessus et la présentation (« Bonjour, je suis », nom, titre) posée à gauche. Validé par Aissatou le 29/11/2026.
  - Une photo détourée (sans arrière-plan, format PNG) donne le meilleur rendu au fondu.
- **Rapport largeur/hauteur des images de projet** : 4:3 pour les cartes ; 16:9 pour l'image principale d'une étude de cas.
- **Bibliothèque d'icônes unique** : Lucide (`lucide-react`), en style contour, 20–24 px.
- **Textes alternatifs obligatoires** pour toutes les images, saisis en français et en anglais dans l'Admin.

## 7. Animations et interactions

- **Animations autorisées** : apparition douce (fondu + léger glissement vers le haut) au défilement, survol des cartes et des boutons, ouverture du menu mobile.
- **Durée maximale** : 300 ms (200 ms pour les survols).
- **Respect de la préférence « réduire les animations »** : si `prefers-reduced-motion` est activé, toutes les animations sont désactivées.

## 8. Accessibilité et performance

- **Contraste minimal** : WCAG AA (4,5:1 texte courant, 3:1 grands textes et icônes).
- **Navigation au clavier** possible partout, focus toujours visible, lien « Aller au contenu » en début de page.
- **Poids maximal d'une image** : 300 Ko après optimisation (formats WebP ou JPG via `next/image`).
- **Score Lighthouse minimal visé** : 90 en performance, accessibilité, bonnes pratiques et SEO.

## 9. Ton éditorial

- **Langues du site** : français (par défaut) et anglais, avec sélecteur FR / EN.
- **Ton des textes** : professionnel et chaleureux, phrases courtes et concrètes.
- **Personne utilisée** : « je ».

## 10. Interdits

L'IA n'a PAS le droit de :

- ajouter une couleur qui n'est pas dans la section 2 (y compris des gris ou des noirs « génériques ») ;
- utiliser une autre police que celles de la section 3 ;
- utiliser l'effet « verre » (transparence + flou) ailleurs que sur la barre de navigation ;
- créer un composant sans respecter les règles des sections 4 et 5 ;
- mettre du texte en dur dans le code : tout texte visible vient de la base de données (via l'Admin) ou des fichiers de traduction FR / EN ;
- utiliser des emojis comme icônes ;
- ajouter des animations de plus de 300 ms, des effets néon, lueurs ou dégradés criards ;
- utiliser une autre bibliothèque d'icônes que Lucide ;
- modifier ce fichier sans validation d'Aissatou.

# Rapport Lighthouse

> Livrable de l'étape 14 du brief. Mesures réalisées le 29/11/2026 sur le **site en ligne** (https://aissatoufaye.vercel.app).

## Méthode

- **Outil** : Lighthouse 12.2.1 (outil officiel de Google), lancé depuis le terminal avec Chrome, sans l'ajouter au projet (`npx`).
- **Pages** : accueil en français (`/`), accueil en anglais (`/en`), une étude de cas (`/projets/joj-dakar-2026`).
- **Appareils** :
  - **mobile** : téléphone moyen simulé, connexion 4G lente, processeur ralenti ;
  - **ordinateur** : réglage « desktop » de Lighthouse.
- **Fiabilité** : chaque mesure est faite **3 fois** ; on garde la **médiane** (la valeur du milieu).
  Les trois notes de performance sont indiquées entre parenthèses.
- **Objectif fixé** : 90 ou plus dans chacune des 4 catégories.
- **Rapports complets** : `docs/lighthouse/avant/` et `docs/lighthouse/apres/` (fichiers HTML à ouvrir dans un navigateur).

## Résultats

### Avant corrections

| Page | Appareil | Performance | Accessibilité | Bonnes pratiques | SEO |
|---|---|---|---|---|---|
| Accueil FR | Mobile | 96 (96 / 97 / 91) | 100 | 100 | 100 |
| Accueil FR | Ordinateur | 100 (100 / 99 / 100) | 100 | 100 | 100 |
| Accueil EN | Mobile | 95 (96 / 94 / 95) | 100 | 100 | 100 |
| Accueil EN | Ordinateur | 100 (100 / 100 / 100) | 100 | 100 | 100 |
| Étude de cas | Mobile | 98 (100 / 98 / 97) | 100 | 100 | 100 |
| Étude de cas | Ordinateur | 100 (99 / 100 / 100) | 100 | 100 | 100 |

### Après corrections

| Page | Appareil | Performance | Accessibilité | Bonnes pratiques | SEO |
|---|---|---|---|---|---|
| Accueil FR | Mobile | 94 (95 / 94 / 91) | 100 | 100 | 100 |
| Accueil FR | Ordinateur | 100 (100 / 100 / 100) | 100 | 100 | 100 |
| Accueil EN | Mobile | 94 (97 / 93 / 94) | 100 | 100 | 100 |
| Accueil EN | Ordinateur | 100 (100 / 100 / 100) | 100 | 100 | 100 |
| Étude de cas | Mobile | 99 (99 / 98 / 99) | 100 | 100 | 100 |
| Étude de cas | Ordinateur | 100 (100 / 100 / 98) | 100 | 100 | 100 |

**Objectif atteint** : toutes les pages sont à 90 ou plus, sur mobile et sur ordinateur, dans les 4 catégories.
Les petites différences de performance entre « avant » et « après » (± 2 points) sont dans la variation normale
d'une mesure à l'autre : les corrections ne touchaient pas la vitesse.

### Indicateurs de vitesse (après, médiane)

| Page | Appareil | 1er affichage (FCP) | Plus grand élément affiché (LCP) | Temps de blocage (TBT) | Décalage visuel (CLS) |
|---|---|---|---|---|---|
| Accueil FR | Mobile | 1,3 s | 2,6 s | 200 ms | 0 |
| Accueil EN | Mobile | 1,1 s | 2,6 s | 190 ms | 0 |
| Étude de cas | Mobile | 1,0 s | 1,6 s | 140 ms | 0 |
| Toutes | Ordinateur | 0,2 à 0,5 s | 0,3 à 0,6 s | 0 à 10 ms | 0 |

Repères de Google : LCP « bon » sous 2,5 s, TBT « bon » sous 200 ms, CLS « bon » sous 0,1.
Le décalage visuel est nul partout : rien ne « saute » pendant le chargement (images avec dimensions réservées, polices en `swap`).

## Problèmes trouvés et corrections

| # | Constat de Lighthouse | Explication | Correction |
|---|---|---|---|
| 1 | **Lien du bouton « EN » de l'accueil** : `href="/en/index"` dans le code HTML de la page d'accueil (repéré dans le détail de l'audit d'accessibilité) | La page d'accueil préparée à l'avance porte le nom interne « /index ». Le bouton EN menait donc à `/en/index`, **une page 404**. Vrai bug, que les tests précédents n'avaient pas vu (ils partaient d'une page projet) | `stripLocale()` retire « /index » ; le bouton mène à `/` et `/en`. Vérifié dans le HTML préparé au build et sur le site en ligne |
| 2 | **« Les éléments avec un texte visible n'ont pas de nom accessible correspondant »** (bouton FR / EN, version ordinateur) | Le bouton affiche « FR », mais son nom pour les lecteurs d'écran était « Français ». Une personne qui pilote son ordinateur à la voix (« clique sur FR ») pouvait ne pas l'atteindre (règle WCAG 2.5.3) | Le nom lu devient « fr (Français) » : il contient le texte visible et garde la précision. L'audit ne signale plus rien |

## Points non corrigés (et pourquoi)

| Constat | Taille | Décision |
|---|---|---|
| « JavaScript inutilisé » | 28 à 56 Ko selon la page | Code de Next.js et de React, chargé pour la navigation entre les pages. Le réduire demanderait de modifier le fonctionnement du framework, pour un gain faible (la performance est déjà entre 94 et 100) |
| « Délai de réponse potentiel » (Max Potential FID) sur mobile | 130 à 190 ms | Lié au même code JavaScript, sur un téléphone simulé volontairement lent. Pas d'effet visible : le temps de blocage reste dans la zone « bonne » |
| LCP mobile de l'accueil | 2,6 s | Juste au-dessus du repère de 2,5 s, sur une connexion 4G lente simulée. L'élément concerné n'a pas pu être identifié (voir « Limites ») ; sur mobile, c'est le grand titre ou la photo de profil, déjà optimisée (`next/image`, préchargée, format adapté). La note de performance reste à 94 |

## Limites et remarques honnêtes

- **Variabilité** : Lighthouse simule un téléphone lent en ralentissant le processeur de l'ordinateur qui fait la mesure.
  Lors d'une première série « après », l'étude de cas sur mobile est tombée à **88** (temps de blocage 460 ms) :
  le même fichier JavaScript prenait 421 ms au lieu de 187 ms. Le code étant identique, la cause était l'ordinateur
  de mesure, occupé par le serveur de développement. Serveur arrêté, 5 nouvelles mesures : 91 à 97 (médiane 93),
  puis la série complète présentée ci-dessus. C'est pourquoi on mesure plusieurs fois et on garde la médiane.
- **Images des projets** : les projets n'ont pas encore leurs vraies images (emplacements colorés). Quand elles seront
  ajoutées depuis l'Admin, la performance pourra légèrement baisser ; `next/image` les optimise automatiquement
  (format WebP/AVIF, tailles adaptées à l'écran, chargement différé hors écran). Une nouvelle mesure sera utile à ce moment-là.
- **Audit détaillé en erreur** : l'analyse « quel est le plus grand élément affiché » (*Largest Contentful Paint element*)
  a échoué dans toutes les mesures, à cause d'une incompatibilité entre Lighthouse 12.2.1 et la version récente de Chrome.
  Les notes et les temps mesurés ne sont pas concernés ; seul ce détail manque.
- **Espace Admin** : non mesuré. Il est réservé à l'administratrice et volontairement exclu des moteurs de recherche.
- **Hébergement gratuit** (Vercel, Supabase) : le temps de réponse du serveur peut varier selon la charge ; les pages
  étant préparées à l'avance (statiques), l'effet reste limité.

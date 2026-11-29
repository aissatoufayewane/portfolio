# Rapport de déploiement et de tests en production

> Livrable des étapes 15 (déployer sur Vercel) et 16 (tester en production).
> Tests réalisés le 29/11/2026 sur **https://aissatoufaye.vercel.app**.
> Les données de test ont toutes été supprimées à la fin ; les vrais contenus n'ont pas été modifiés.

## Synthèse

| Domaine | Tests | Réussis | À compléter |
|---|---|---|---|
| 1. Déploiement (étape 15) | 4 | 4 | 0 |
| 2. Liens et navigation | 4 | 4 | 0 |
| 3. Affichage (4 tailles d'écran) | 4 | 4 | 0 |
| 4. Accessibilité et interactions | 4 | 4 | 0 |
| 5. Admin en ligne | 5 | 5 | 0 |
| 6. CV en ligne | 3 | 3 | 0 |
| 7. Vrai téléphone | 1 | 1 | 0 |
| **Total** | **25** | **25** | **0** |

## 1. Déploiement sur Vercel (étape 15)

Fonctionnement : chaque envoi sur la branche `main` de GitHub déclenche automatiquement une construction et une mise en ligne par Vercel.

| # | Vérification | Résultat | Statut |
|---|---|---|---|
| 1 | Mise à jour automatique depuis GitHub | Tous les déploiements de production sont « Prêt » (construction en 20 à 37 s). Le dernier déployé (`4dc3147`) correspond au dernier envoi sur GitHub | ✅ |
| 2 | Variables d'environnement du projet | 2 variables seulement : adresse Supabase et clé **publique** (type « Configuration »). Aucune clé secrète | ✅ |
| 3 | Connexion Admin en ligne (adresses autorisées dans Supabase : *Site URL* et *Redirect URLs*) | Connexion de l'administratrice réussie sur le site en ligne | ✅ |
| 4 | Pages préparées à l'avance | `/` et `/en` sont entièrement statiques ; les 14 études de cas (7 par langue) sont préparées au moment de la construction ; les pages Admin sont générées à chaque visite (données en direct) | ✅ |

## 2. Liens et navigation

Méthode : un script parcourt le site en ligne à partir de `/` et `/en`, suit chaque lien interne et vérifie le code de réponse
et l'existence de chaque ancre (`#projets`, `#contact`…) sur la page visée.

| # | Test | Résultat | Statut |
|---|---|---|---|
| 1 | Pages trouvées | 16 pages : accueil et 7 études de cas, en français et en anglais ; toutes en code 200 | ✅ |
| 2 | Liens internes et ancres | 196 liens vérifiés : **0 lien cassé**, 0 ancre manquante (menu, boutons, cartes projets, fil d'Ariane, projet précédent / suivant, bouton FR / EN, pied de page) | ✅ |
| 3 | Liens externes | CV (PDF), WhatsApp et Instagram répondent ; LinkedIn refuse les vérifications automatiques (code 999, protection anti-robots habituelle), adresse correcte | ✅ |
| 4 | Projet masqué (`/projets/projet-masque-test`, FR et EN) | 404 ; absent du plan du site et de l'accueil | ✅ |

## 3. Affichage à 4 tailles d'écran

| # | Taille | Pages testées | Résultat | Statut |
|---|---|---|---|---|
| 1 | 320 px (petit téléphone) | Accueil FR | Pas de défilement horizontal, aucun texte sous 12 px | ✅ |
| 2 | 375 px (téléphone) | Accueil EN, étude de cas | Pas de défilement horizontal | ✅ |
| 3 | 768 px (tablette) | Accueil FR | Pas de défilement horizontal ; menu mobile affiché | ✅ |
| 4 | 1280 px (ordinateur) | Étude de cas EN | Pas de défilement horizontal ; navigation complète affichée | ✅ |

Remarque : les liens « Voir l'étude de cas » mesurent 20 px de haut, mais leur zone cliquable couvre toute la carte projet ;
les liens du pied de page (19 px) sont assez espacés pour respecter la règle d'accessibilité sur la taille des cibles (WCAG 2.5.8).

## 4. Accessibilité et interactions

| # | Test | Résultat | Statut |
|---|---|---|---|
| 1 | Clavier : première touche Tab | Le lien « Aller au contenu » apparaît et mène au contenu | ✅ |
| 2 | Thème clair / sombre | Bascule immédiate, choix mémorisé | ✅ |
| 3 | Menu mobile (anglais) | Libellés en anglais ; à l'ouverture, le focus va dans le menu et la page derrière ne défile plus ; Échap ferme le menu et rend le focus au bouton | ✅ |
| 4 | Scores Lighthouse | 100 en accessibilité sur toutes les pages (voir `rapport-lighthouse.md`) | ✅ |

## 5. Admin en ligne

L'administratrice s'est connectée elle-même ; les tests ont ensuite été faits avec des données de test, supprimées aussitôt.

| # | Test | Résultat | Statut |
|---|---|---|---|
| 1 | Modifier un texte (titre de la section Compétences) | Visible immédiatement sur le site public, puis titre d'origine remis et vérifié | ✅ |
| 2 | Ajouter une compétence de test | Visible sur `/` et `/en` (le champ anglais vide affiche le français, comme prévu) | ✅ |
| 3 | Supprimer la compétence de test (avec confirmation) | Disparue du site dans les deux langues | ✅ |
| 4 | Envoyer une image dans la galerie du projet masqué, puis la supprimer | Image enregistrée dans Supabase (200), projet toujours invisible (404) ; après suppression, fichier effacé du stockage (400) | ✅ |
| 5 | Message envoyé depuis le formulaire public | « Merci, votre message a bien été envoyé. » ; message reçu dans l'Admin (non lu), puis supprimé ; le vrai message reçu n'a pas été touché | ✅ |

## 6. CV en ligne

| # | Test | Résultat | Statut |
|---|---|---|---|
| 1 | Bouton de téléchargement | « Télécharger mon CV » sur `/`, « Download my CV » sur `/en` | ✅ |
| 2 | Fichier | Vrai PDF (signature `%PDF-`), 162 Ko, téléchargé sous le nom `CV-Aissatou-FAYE.pdf` | ✅ |
| 3 | Données personnelles de tiers (règle 7 du brief) | Version web sans références | ✅ |

**Point signalé à l'administratrice** : le numéro de téléphone écrit dans le CV ne correspond pas à celui du site
(chiffres en trop). À corriger dans le fichier, puis à remplacer depuis `/admin/cv`.

## 7. Vrai téléphone

| # | Test | Résultat | Statut |
|---|---|---|---|
| 1 | Lecture, menu, bouton FR / EN et défilement sur le téléphone de l'administratrice | Tout fonctionne, aucune gêne signalée (test fait par Aissatou) | ✅ |

## 8. Recommandations hors du code

| Constat | Recommandation |
|---|---|
| Le compte Vercel n'a pas la double authentification (bandeau « Activer l'authentification à deux facteurs ») | L'activer : le compte Vercel contrôle la mise en ligne du site |
| Un **autre** projet du compte Vercel (« v0-générer-application-web », intégration Supabase « supabase-blue-park ») contient des clés secrètes Supabase (`service_role`, mot de passe Postgres…) signalées « Nécessite une attention particulière » | Hors du portfolio, mais à traiter : si ce projet n'est plus utilisé, le supprimer ou retirer l'intégration ; sinon, utiliser « Rotation des secrets de Supabase ». Vérifier que « supabase-blue-park » n'est pas la base du portfolio |

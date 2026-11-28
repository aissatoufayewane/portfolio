# CADRAGE.md — Portfolio d'Aissatou Faye

> Étape 1 du projet « Vibe Coding : mon portfolio en ligne avec espace admin » (ODC).
> Ce document répond à trois questions : pour qui est le site, que doit-il montrer, avec quel contenu.
>
> **Statut : validé par Aissatou le 28/11/2026.**

---

## 1. Qui est mon public ?

- **Public principal** : recruteurs et responsables d'agences digitales, de PME, de startups et d'ONG qui cherchent une référente digitale ou une cheffe de projet digital junior.
- **Public secondaire** : futurs clients en freelance (entrepreneurs, petites structures) qui ont besoin d'accompagnement digital.

## 2. Que doivent-ils voir en 30 secondes ?

1. **Qui je suis** : Aissatou Faye, référente digitale.
2. **Ma valeur** : je relie gestion de projet, design UI/UX et création audiovisuelle.
3. **Des preuves** : 3 projets phares mis en avant dès la page d'accueil.
4. **Comment me joindre** : WhatsApp, e-mail et téléchargement du CV en un clic.

## 3. Mes 3 projets phares (sélection de départ)

| Projet | Domaine | Ce qu'il prouve |
|---|---|---|
| **Clip Birima** | Audiovisuel | Scénario, storyboard, coordination du tournage et postproduction |
| **JOJ Dakar 2026** | Identité visuelle | Logo, mascotte, charte graphique et déclinaisons print/digitales |
| **DakarLoisirs** | UX/UI mobile | Recherche utilisateur, parcours et refonte d'une application |

**Règle importante** : cette sélection n'est pas figée dans le code. C'est moi qui choisis, depuis l'Admin, quels projets sont publiés, lesquels sont mis en avant comme « phares », et dans quel ordre.

Les visuels du dossier `Projets` servent de **références** pour définir la structure des cartes et des études de cas. Le contenu final sera saisi depuis l'Admin.

> Note technique : la vidéo du clip pèse environ 2 Go. Elle sera hébergée sur YouTube (ou Vimeo) et intégrée par lien, car le stockage Supabase gratuit limite chaque fichier à 50 Mo.

## 4. Structure d'un projet

**Carte projet** (liste) : image de couverture, titre, domaine, description courte, technologies/outils, liens (démo, vidéo, fichier).

**Étude de cas** (page détail) :
1. Contexte et objectif
2. Mon rôle
3. Démarche (étapes clés)
4. Outils utilisés
5. Livrables et résultats (galerie d'images ou vidéo)

## 5. Sections du site et contenu disponible

| Section | Contenu déjà disponible | À préparer |
|---|---|---|
| Hero | Nom, titre, photo (CV) | Phrase d'accroche, photo en bonne résolution |
| À propos | Résumé du CV, centres d'intérêt | Reformulation |
| Compétences | 5 blocs du CV | — |
| Projets | Visuels du dossier `Projets` | Textes des études de cas (via l'Admin) |
| Expériences et formations | Wave, Sonatel, stages, ODC, Master | — |
| Contact | E-mail, WhatsApp | Liens réseaux sociaux |
| CV | PDF existant | — |

## 6. Décisions complémentaires

- **Nom du portfolio** : Aissatou FAYE
- **Langues** : site bilingue français (langue par défaut) et anglais, avec un sélecteur FR / EN.
  Tous les textes saisis dans l'Admin auront une version française et une version anglaise.

## 7. Points encore ouverts

- [ ] Réseaux sociaux à afficher (LinkedIn, Instagram, Behance…) — modifiables ensuite depuis l'Admin

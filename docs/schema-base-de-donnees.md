# Schéma de la base de données

> Étape 8 du projet. Schéma proposé par l'IA, relu et validé par Aissatou le 28/11/2026.
> Script de création : `supabase/migrations/20261128120000_schema_initial.sql`
> Données initiales : `supabase/seed.sql`

## Principes

- **Une case par contenu visible** : tout ce qui s'affiche sur le site est stocké en base, donc modifiable depuis l'Admin.
- **Bilingue** : chaque texte a une colonne `_fr` (obligatoire) et `_en` (facultative, le français sert de secours).
- **Ordre** : colonne `ordre` partout où l'on peut réordonner.
- **Valeurs imposées** : contraintes `CHECK` (couleurs, polices, niveaux, types…) pour protéger les règles de design.
- **Dates techniques** : `cree_le`, `modifie_le` (mise à jour automatique par un trigger).

## Les 14 tables

| Table | Rôle | Lignes |
|---|---|---|
| `profil` | Hero, À propos, coordonnées, CV | 1 seule |
| `apparence` | Couleur principale, polices, thème par défaut | 1 seule |
| `seo` | Titre, description, image de partage | 1 seule |
| `sections` | Titres et introductions des sections | 5 |
| `centres_interet` | Centres d'intérêt (À propos) | n |
| `langues` | Langues (À propos) | n |
| `categories_competences` | Catégories de compétences (icône, ordre) | n |
| `competences` | Compétences → `categorie_id` | n |
| `projets` | Carte + étude de cas, `publie`, `phare` | n |
| `projet_etapes` | Étapes de la démarche → `projet_id` | n |
| `projet_images` | Galerie → `projet_id` | n |
| `experiences` | Expériences et formations (`type`) | n |
| `liens_sociaux` | Réseaux sociaux | n |
| `messages` | Messages du formulaire de contact | n |

### Relations

```
categories_competences 1 ──── n competences        (suppression en cascade)
projets                1 ──── n projet_etapes      (suppression en cascade)
projets                1 ──── n projet_images      (suppression en cascade)
```

Choix de conception :
- `categories_competences` séparée de `competences` (normalisation) : l'icône et l'ordre d'une catégorie ne sont saisis qu'une fois, sans risque de faute de frappe.
- `projet_etapes` et `projet_images` séparées : nombre libre d'étapes et d'images, réordonnables.
- `sections` ajoutée au modèle du brief : les titres et introductions des sections sont visibles, donc modifiables.

## Sécurité (RLS)

| Qui | Droits |
|---|---|
| Visiteur (`anon`) | Lecture du contenu public ; projets **publiés** uniquement (et leurs étapes / images) ; **envoi** d'un message, jamais de lecture |
| Administratrice | Tous les droits, grâce au rôle `admin` dans `app_metadata` (fonction `is_admin()`) |

Le rôle `admin` est placé dans `app_metadata`, que l'utilisatrice ne peut pas modifier elle-même : un compte créé par erreur n'aurait aucun droit d'écriture.

## Stockage (Supabase Storage)

| Bucket | Contenu | Types | Taille max |
|---|---|---|---|
| `medias` | Photo, images de projets, image de partage | JPG, PNG, WebP | 2 Mo |
| `documents` | CV | PDF | 5 Mo |

Lecture publique par URL ; envoi, remplacement et suppression réservés à l'administratrice.

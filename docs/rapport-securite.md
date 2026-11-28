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

## À compléter

- Accès à `/admin` sans connexion (étape 10)
- Envoi d'un fichier interdit dans l'Admin (étape 12)
- Vérification qu'aucune clé n'apparaît sur GitHub ni dans le navigateur (étape 13)

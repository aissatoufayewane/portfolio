-- =====================================================================
-- Donner le rôle « admin » à un compte (étape 10)
-- À exécuter dans Supabase → SQL Editor, APRÈS avoir créé le compte
-- dans Authentication → Users.
--
-- Remplacer VOTRE_EMAIL@exemple.com par l'e-mail du compte administrateur.
-- Aucun mot de passe n'est nécessaire ni stocké ici.
-- =====================================================================

update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
where email = 'VOTRE_EMAIL@exemple.com';

-- Vérification : doit afficher une ligne avec role = admin
select email, raw_app_meta_data ->> 'role' as role
from auth.users
where email = 'VOTRE_EMAIL@exemple.com';

-- =====================================================================
-- Portfolio d'Aissatou FAYE : schéma initial de la base de données
-- Étape 8 du projet (schéma validé par Aissatou le 28/11/2026)
--
-- Contenu :
--   1. Fonctions utilitaires (rôle admin, date de modification)
--   2. Les 14 tables, avec leurs contraintes
--   3. Les règles de sécurité RLS (Row Level Security)
--   4. Les espaces de stockage de fichiers (buckets) et leurs règles
--
-- Conventions (REGLES_PROJET.md) :
--   - noms de tables et colonnes en français, en snake_case
--   - textes bilingues : colonne _fr obligatoire, colonne _en facultative
--   - valeurs autorisées imposées par des contraintes CHECK
--
-- Tout le script est dans une transaction (begin … commit) :
-- en cas d'erreur, RIEN n'est créé, et on peut corriger puis relancer proprement.
-- =====================================================================

begin;


-- ---------------------------------------------------------------------
-- 1. FONCTIONS UTILITAIRES
-- ---------------------------------------------------------------------

-- Vrai si l'utilisateur connecté a le rôle « admin » dans son app_metadata.
-- app_metadata ne peut être modifié que depuis le serveur / le tableau de bord Supabase :
-- un utilisateur ne peut pas se donner ce rôle lui-même.
create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- Met à jour automatiquement la colonne modifie_le à chaque modification
create or replace function public.maj_modifie_le()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.modifie_le = now();
  return new;
end;
$$;


-- ---------------------------------------------------------------------
-- 2. TABLES
-- ---------------------------------------------------------------------

-- 2.1 PROFIL (une seule ligne) : Hero, À propos, coordonnées, CV
create table public.profil (
  id               smallint primary key default 1 check (id = 1),
  nom              text not null check (char_length(nom) between 2 and 80),
  titre_fr         text not null check (char_length(titre_fr) <= 80),
  titre_en         text check (char_length(titre_en) <= 80),
  accroche_fr      text not null check (char_length(accroche_fr) <= 200),
  accroche_en      text check (char_length(accroche_en) <= 200),
  mot_en_valeur_fr text check (char_length(mot_en_valeur_fr) <= 40),
  mot_en_valeur_en text check (char_length(mot_en_valeur_en) <= 40),
  intro_fr         text not null check (char_length(intro_fr) <= 400),
  intro_en         text check (char_length(intro_en) <= 400),
  presentation_fr  text not null check (char_length(presentation_fr) <= 1500),
  presentation_en  text check (char_length(presentation_en) <= 1500),
  photo_url        text,
  photo_alt_fr     text not null default 'Portrait' check (char_length(photo_alt_fr) <= 150),
  photo_alt_en     text check (char_length(photo_alt_en) <= 150),
  email            text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  whatsapp         text not null check (whatsapp ~ '^\+[0-9]{8,15}$'),
  cv_url           text,
  cree_le          timestamptz not null default now(),
  modifie_le       timestamptz not null default now()
);

-- 2.2 APPARENCE (une seule ligne) : choix limités aux valeurs de REGLES_DESIGN.md
create table public.apparence (
  id                 smallint primary key default 1 check (id = 1),
  couleur_principale text not null default 'bordeaux'
                     check (couleur_principale in ('bordeaux', 'prune', 'framboise')),
  police_titres      text not null default 'playfair' check (police_titres in ('playfair', 'fraunces')),
  police_texte       text not null default 'poppins' check (police_texte in ('poppins', 'inter')),
  theme_par_defaut   text not null default 'systeme' check (theme_par_defaut in ('systeme', 'clair', 'sombre')),
  cree_le            timestamptz not null default now(),
  modifie_le         timestamptz not null default now()
);

-- 2.3 SEO (une seule ligne) : titre, description et image de partage
create table public.seo (
  id                smallint primary key default 1 check (id = 1),
  titre_fr          text not null check (char_length(titre_fr) <= 70),
  titre_en          text check (char_length(titre_en) <= 70),
  description_fr    text not null check (char_length(description_fr) <= 170),
  description_en    text check (char_length(description_en) <= 170),
  image_partage_url text,
  cree_le           timestamptz not null default now(),
  modifie_le        timestamptz not null default now()
);

-- 2.4 SECTIONS : titres et introductions des sections de la page d'accueil
create table public.sections (
  id               bigint generated always as identity primary key,
  cle              text not null unique
                   check (cle in ('a-propos', 'competences', 'projets', 'parcours', 'contact')),
  titre_fr         text not null check (char_length(titre_fr) <= 100),
  titre_en         text check (char_length(titre_en) <= 100),
  mot_en_valeur_fr text check (char_length(mot_en_valeur_fr) <= 40),
  mot_en_valeur_en text check (char_length(mot_en_valeur_en) <= 40),
  intro_fr         text check (char_length(intro_fr) <= 400),
  intro_en         text check (char_length(intro_en) <= 400),
  cree_le          timestamptz not null default now(),
  modifie_le       timestamptz not null default now()
);

-- 2.5 CENTRES D'INTÉRÊT (section À propos)
create table public.centres_interet (
  id         bigint generated always as identity primary key,
  libelle_fr text not null check (char_length(libelle_fr) between 1 and 60),
  libelle_en text check (char_length(libelle_en) <= 60),
  icone      text not null default 'sparkles' check (icone ~ '^[a-z0-9-]{1,40}$'),
  ordre      integer not null default 0,
  cree_le    timestamptz not null default now(),
  modifie_le timestamptz not null default now()
);

-- 2.6 LANGUES (section À propos)
create table public.langues (
  id         bigint generated always as identity primary key,
  libelle_fr text not null check (char_length(libelle_fr) between 1 and 40),
  libelle_en text check (char_length(libelle_en) <= 40),
  niveau_fr  text not null check (char_length(niveau_fr) between 1 and 40),
  niveau_en  text check (char_length(niveau_en) <= 40),
  ordre      integer not null default 0,
  cree_le    timestamptz not null default now(),
  modifie_le timestamptz not null default now()
);

-- 2.7 CATÉGORIES DE COMPÉTENCES
create table public.categories_competences (
  id         bigint generated always as identity primary key,
  nom_fr     text not null check (char_length(nom_fr) between 1 and 60),
  nom_en     text check (char_length(nom_en) <= 60),
  icone      text not null default 'sparkles' check (icone ~ '^[a-z0-9-]{1,40}$'),
  ordre      integer not null default 0,
  cree_le    timestamptz not null default now(),
  modifie_le timestamptz not null default now()
);

-- 2.8 COMPÉTENCES : chacune rattachée à une catégorie
-- (supprimer une catégorie supprime ses compétences : « on delete cascade »)
create table public.competences (
  id           bigint generated always as identity primary key,
  categorie_id bigint not null references public.categories_competences (id) on delete cascade,
  nom_fr       text not null check (char_length(nom_fr) between 1 and 80),
  nom_en       text check (char_length(nom_en) <= 80),
  niveau       text check (niveau in ('avance', 'intermediaire', 'notions')),
  ordre        integer not null default 0,
  cree_le      timestamptz not null default now(),
  modifie_le   timestamptz not null default now()
);
create index competences_categorie_id_idx on public.competences (categorie_id);

-- 2.9 PROJETS : carte + étude de cas
create table public.projets (
  id                       uuid primary key default gen_random_uuid(),
  slug                     text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  titre_fr                 text not null check (char_length(titre_fr) between 1 and 100),
  titre_en                 text check (char_length(titre_en) <= 100),
  domaine_fr               text not null check (char_length(domaine_fr) between 1 and 60),
  domaine_en               text check (char_length(domaine_en) <= 60),
  description_courte_fr    text not null check (char_length(description_courte_fr) between 1 and 300),
  description_courte_en    text check (char_length(description_courte_en) <= 300),
  outils                   text[] not null default '{}',
  image_couverture_url     text,
  image_couverture_alt_fr  text not null default 'Image du projet' check (char_length(image_couverture_alt_fr) <= 150),
  image_couverture_alt_en  text check (char_length(image_couverture_alt_en) <= 150),
  video_url                text check (video_url ~ '^https://'),
  demo_url                 text check (demo_url ~ '^https://'),
  contexte_fr              text check (char_length(contexte_fr) <= 2000),
  contexte_en              text check (char_length(contexte_en) <= 2000),
  role_fr                  text check (char_length(role_fr) <= 2000),
  role_en                  text check (char_length(role_en) <= 2000),
  resultats_fr             text check (char_length(resultats_fr) <= 2000),
  resultats_en             text check (char_length(resultats_en) <= 2000),
  publie                   boolean not null default false,  -- un nouveau projet est masqué par défaut
  phare                    boolean not null default false,
  ordre                    integer not null default 0,
  cree_le                  timestamptz not null default now(),
  modifie_le               timestamptz not null default now()
);

-- 2.10 ÉTAPES DE LA DÉMARCHE d'un projet
create table public.projet_etapes (
  id             bigint generated always as identity primary key,
  projet_id      uuid not null references public.projets (id) on delete cascade,
  titre_fr       text not null check (char_length(titre_fr) between 1 and 100),
  titre_en       text check (char_length(titre_en) <= 100),
  description_fr text not null check (char_length(description_fr) between 1 and 600),
  description_en text check (char_length(description_en) <= 600),
  ordre          integer not null default 0,
  cree_le        timestamptz not null default now(),
  modifie_le     timestamptz not null default now()
);
create index projet_etapes_projet_id_idx on public.projet_etapes (projet_id);

-- 2.11 IMAGES DE LA GALERIE d'un projet
create table public.projet_images (
  id         bigint generated always as identity primary key,
  projet_id  uuid not null references public.projets (id) on delete cascade,
  url        text not null,
  alt_fr     text not null check (char_length(alt_fr) between 1 and 150),
  alt_en     text check (char_length(alt_en) <= 150),
  ordre      integer not null default 0,
  cree_le    timestamptz not null default now(),
  modifie_le timestamptz not null default now()
);
create index projet_images_projet_id_idx on public.projet_images (projet_id);

-- 2.12 EXPÉRIENCES ET FORMATIONS
create table public.experiences (
  id             bigint generated always as identity primary key,
  type           text not null check (type in ('experience', 'formation')),
  intitule_fr    text not null check (char_length(intitule_fr) between 1 and 120),
  intitule_en    text check (char_length(intitule_en) <= 120),
  organisation   text not null check (char_length(organisation) between 1 and 150),
  date_debut     date not null,
  date_fin       date,  -- vide = « en cours »
  description_fr text check (char_length(description_fr) <= 600),
  description_en text check (char_length(description_en) <= 600),
  ordre          integer not null default 0,
  cree_le        timestamptz not null default now(),
  modifie_le     timestamptz not null default now(),
  constraint experiences_dates_coherentes check (date_fin is null or date_fin >= date_debut)
);

-- 2.13 LIENS SOCIAUX
create table public.liens_sociaux (
  id         bigint generated always as identity primary key,
  reseau     text not null check (char_length(reseau) between 1 and 40),
  url        text not null check (url ~ '^https://'),
  icone      text not null default 'globe' check (icone ~ '^[a-z0-9-]{1,40}$'),
  ordre      integer not null default 0,
  cree_le    timestamptz not null default now(),
  modifie_le timestamptz not null default now()
);

-- 2.14 MESSAGES reçus par le formulaire de contact
-- (mêmes limites que le schéma Zod src/lib/validations/contact.ts)
create table public.messages (
  id        bigint generated always as identity primary key,
  nom       text not null check (char_length(nom) between 2 and 80),
  email     text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  message   text not null check (char_length(message) between 10 and 2000),
  envoye_le timestamptz not null default now(),
  lu        boolean not null default false
);
create index messages_envoye_le_idx on public.messages (envoye_le desc);

-- Mise à jour automatique de modifie_le sur toutes les tables de contenu
do $$
declare
  t text;
begin
  foreach t in array array[
    'profil', 'apparence', 'seo', 'sections', 'centres_interet', 'langues',
    'categories_competences', 'competences', 'projets', 'projet_etapes',
    'projet_images', 'experiences', 'liens_sociaux'
  ]
  loop
    execute format(
      'create trigger maj_modifie_le before update on public.%I
       for each row execute function public.maj_modifie_le()', t);
  end loop;
end;
$$;


-- ---------------------------------------------------------------------
-- 3. SÉCURITÉ : RLS (Row Level Security)
-- ---------------------------------------------------------------------
-- Règle générale :
--   - visiteur (anon) : lecture du contenu public uniquement
--   - administratrice (rôle admin) : lecture et écriture de tout
--   - messages : le public peut seulement en ENVOYER, jamais les lire

-- Droits de base (la RLS filtre ensuite ligne par ligne)
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant insert on public.messages to anon;
revoke select on public.messages from anon;

-- 3.1 Tables de contenu public : lecture pour tous, écriture pour l'admin
do $$
declare
  t text;
begin
  foreach t in array array[
    'profil', 'apparence', 'seo', 'sections', 'centres_interet', 'langues',
    'categories_competences', 'competences', 'experiences', 'liens_sociaux'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "Lecture publique" on public.%I for select to anon, authenticated using (true)', t);
    execute format(
      'create policy "Ecriture admin" on public.%I for all to authenticated
       using ((select public.is_admin())) with check ((select public.is_admin()))', t);
  end loop;
end;
$$;

-- 3.2 Projets : le public ne voit QUE les projets publiés
alter table public.projets enable row level security;

create policy "Lecture des projets publiés" on public.projets
  for select to anon, authenticated
  using (publie or (select public.is_admin()));

create policy "Ecriture admin" on public.projets
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- 3.3 Étapes et images : visibles seulement si leur projet est publié
alter table public.projet_etapes enable row level security;

create policy "Lecture si projet publié" on public.projet_etapes
  for select to anon, authenticated
  using (exists (
    select 1 from public.projets p
    where p.id = projet_id and (p.publie or (select public.is_admin()))
  ));

create policy "Ecriture admin" on public.projet_etapes
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

alter table public.projet_images enable row level security;

create policy "Lecture si projet publié" on public.projet_images
  for select to anon, authenticated
  using (exists (
    select 1 from public.projets p
    where p.id = projet_id and (p.publie or (select public.is_admin()))
  ));

create policy "Ecriture admin" on public.projet_images
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- 3.4 Messages : envoi public, lecture et gestion réservées à l'admin
alter table public.messages enable row level security;

create policy "Envoi public d'un message" on public.messages
  for insert to anon, authenticated
  with check (lu = false);

create policy "Lecture admin" on public.messages
  for select to authenticated
  using ((select public.is_admin()));

create policy "Modification admin" on public.messages
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Suppression admin" on public.messages
  for delete to authenticated
  using ((select public.is_admin()));


-- ---------------------------------------------------------------------
-- 4. STOCKAGE DES FICHIERS (Supabase Storage)
-- ---------------------------------------------------------------------
-- medias    : photo de profil, images de projets, image de partage (JPG, PNG, WebP, 2 Mo max)
-- documents : CV (PDF, 5 Mo max)
-- Les deux sont en lecture publique ; seule l'admin peut envoyer, remplacer ou supprimer.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('medias', 'medias', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('documents', 'documents', true, 5242880, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Envoi de fichiers par l'admin" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('medias', 'documents') and (select public.is_admin()));

create policy "Modification de fichiers par l'admin" on storage.objects
  for update to authenticated
  using (bucket_id in ('medias', 'documents') and (select public.is_admin()))
  with check (bucket_id in ('medias', 'documents') and (select public.is_admin()));

create policy "Suppression de fichiers par l'admin" on storage.objects
  for delete to authenticated
  using (bucket_id in ('medias', 'documents') and (select public.is_admin()));

-- L'admin peut lister les fichiers (dans l'Admin) ; le public accède aux fichiers par leur URL publique
create policy "Liste des fichiers pour l'admin" on storage.objects
  for select to authenticated
  using (bucket_id in ('medias', 'documents') and (select public.is_admin()));

commit;

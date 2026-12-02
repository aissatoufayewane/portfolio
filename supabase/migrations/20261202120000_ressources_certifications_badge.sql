-- =====================================================================
-- Portfolio d'Aissatou FAYE : ressources, certifications et badge (validés par Aissatou le 02/12/2026)
--
--   1. Badge de disponibilité : colonne profil.statut
--   2. Section « Certifications » du site (table sections)
--   3. Ressources de cours PRIVÉES : table « ressources » + bucket privé « ressources »
--   4. Certifications : table « certifications » + bucket privé « attestations »
--
-- À exécuter UNE fois dans Supabase → SQL Editor (après les migrations précédentes).
-- Tout est dans une transaction : en cas d'erreur, rien n'est modifié.
-- =====================================================================

begin;


-- ---------------------------------------------------------------------
-- 1. BADGE DE DISPONIBILITÉ
-- ---------------------------------------------------------------------
alter table public.profil
  add column if not exists statut text not null default 'aucun'
  check (statut in ('aucun', 'en_poste', 'en_stage', 'disponible', 'freelance'));


-- ---------------------------------------------------------------------
-- 2. SECTION « CERTIFICATIONS »
-- ---------------------------------------------------------------------
alter table public.sections drop constraint if exists sections_cle_check;
alter table public.sections add constraint sections_cle_check
  check (cle in ('a-propos', 'competences', 'projets', 'parcours', 'contact', 'certifications'));

insert into public.sections (cle, titre_fr, titre_en, mot_en_valeur_fr, mot_en_valeur_en, intro_fr, intro_en)
values (
  'certifications',
  'Mes certifications',
  'My certifications',
  'certifications',
  'certifications',
  'Les formations validées qui attestent de mes compétences.',
  'Completed training programmes that certify my skills.'
)
on conflict (cle) do nothing;


-- ---------------------------------------------------------------------
-- 3. RESSOURCES DE COURS (espace PRIVÉ de l'administratrice)
-- ---------------------------------------------------------------------
create table public.ressources (
  id              bigint generated always as identity primary key,
  titre           text not null check (char_length(titre) between 2 and 150),
  description     text check (char_length(description) <= 1000),
  type            text not null check (type in ('fichier', 'lien')),
  categorie_lien  text check (categorie_lien in ('video', 'article', 'tutoriel', 'formation', 'autre')),
  url             text check (char_length(url) <= 2000 and url ~* '^https?://'),
  fichier_chemin  text check (char_length(fichier_chemin) <= 300),
  fichier_nom     text check (char_length(fichier_nom) <= 200),
  fichier_taille  bigint check (fichier_taille between 1 and 52428800),
  fichier_type    text check (char_length(fichier_type) <= 150),
  module          text check (char_length(module) <= 80),
  thematique      text check (char_length(thematique) <= 80),
  competence_id   bigint references public.competences (id) on delete set null,
  cree_le         timestamptz not null default now(),
  modifie_le      timestamptz not null default now(),
  -- Un lien a une adresse et pas de fichier ; un fichier a un fichier et pas d'adresse
  check (
    (type = 'lien' and url is not null and fichier_chemin is null)
    or (type = 'fichier' and fichier_chemin is not null and url is null)
  )
);
create index ressources_cree_le_idx on public.ressources (cree_le desc);

create trigger maj_modifie_le before update on public.ressources
  for each row execute function public.maj_modifie_le();

-- Personne d'autre que l'administratrice ne peut lire ou modifier les ressources
alter table public.ressources enable row level security;
revoke all on public.ressources from anon, authenticated;
grant select, insert, update, delete on public.ressources to authenticated;

create policy "Ressources : admin uniquement" on public.ressources
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));


-- ---------------------------------------------------------------------
-- 4. CERTIFICATIONS
-- ---------------------------------------------------------------------
create table public.certifications (
  id                    bigint generated always as identity primary key,
  titre_fr              text not null check (char_length(titre_fr) between 2 and 150),
  titre_en              text check (char_length(titre_en) <= 150),
  organisme             text not null check (char_length(organisme) between 2 and 100),
  date_obtention        date not null,
  lien_verification     text check (char_length(lien_verification) <= 500 and lien_verification ~* '^https?://'),
  attestation_chemin    text check (char_length(attestation_chemin) <= 300),
  attestation_type      text check (attestation_type in ('application/pdf', 'image/jpeg', 'image/png', 'image/webp')),
  afficher              boolean not null default false,
  attestation_publique  boolean not null default false,
  ordre                 integer not null default 0,
  cree_le               timestamptz not null default now(),
  modifie_le            timestamptz not null default now()
);

create trigger maj_modifie_le before update on public.certifications
  for each row execute function public.maj_modifie_le();

-- Le public voit SEULEMENT les certifications que l'administratrice a choisi d'afficher
alter table public.certifications enable row level security;
revoke all on public.certifications from anon, authenticated;
grant select on public.certifications to anon;
grant select, insert, update, delete on public.certifications to authenticated;

create policy "Lecture des certifications affichées" on public.certifications
  for select to anon, authenticated
  using (afficher or (select public.is_admin()));

create policy "Ecriture admin" on public.certifications
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));


-- ---------------------------------------------------------------------
-- 5. STOCKAGE PRIVÉ (buckets « ressources » et « attestations »)
-- ---------------------------------------------------------------------
-- public = false : aucun fichier n'est accessible par une adresse publique.
-- Les fichiers s'ouvrent uniquement par des liens temporaires (quelques minutes).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('ressources', 'ressources', false, 52428800, array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg', 'image/png', 'image/webp'
  ]),
  ('attestations', 'attestations', false, 4194304, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Administratrice : lecture, envoi, remplacement et suppression dans les deux buckets
create policy "Fichiers privés : lecture admin" on storage.objects
  for select to authenticated
  using (bucket_id in ('ressources', 'attestations') and (select public.is_admin()));

create policy "Fichiers privés : envoi admin" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('ressources', 'attestations') and (select public.is_admin()));

create policy "Fichiers privés : modification admin" on storage.objects
  for update to authenticated
  using (bucket_id in ('ressources', 'attestations') and (select public.is_admin()))
  with check (bucket_id in ('ressources', 'attestations') and (select public.is_admin()));

create policy "Fichiers privés : suppression admin" on storage.objects
  for delete to authenticated
  using (bucket_id in ('ressources', 'attestations') and (select public.is_admin()));

-- Visiteurs : une attestation peut être ouverte (lien temporaire) UNIQUEMENT si sa certification
-- est affichée sur le portfolio ET que l'administratrice l'a rendue consultable.
create policy "Attestations consultables par le public" on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'attestations'
    and exists (
      select 1 from public.certifications c
      where c.attestation_chemin = storage.objects.name and c.afficher and c.attestation_publique
    )
  );

commit;

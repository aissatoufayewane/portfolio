-- =====================================================================
-- Portfolio d'Aissatou FAYE : 3 nouvelles options (validées par Aissatou le 01/12/2026)
--
--   1. CV désactivable : colonne profil.cv_actif
--   2. Page de maintenance : table « maintenance » (une seule ligne)
--   3. Compteur de visiteurs : table « visites » + fonction de statistiques
--
-- À exécuter UNE fois dans Supabase → SQL Editor (après le schéma initial).
-- Tout est dans une transaction : en cas d'erreur, rien n'est modifié.
-- =====================================================================

begin;


-- ---------------------------------------------------------------------
-- 1. CV DÉSACTIVABLE
-- ---------------------------------------------------------------------
-- Vrai : le bouton du CV est affiché sur le site. Faux : il est masqué, mais le fichier est conservé.
alter table public.profil
  add column if not exists cv_actif boolean not null default true;


-- ---------------------------------------------------------------------
-- 2. MAINTENANCE (une seule ligne)
-- ---------------------------------------------------------------------
create table public.maintenance (
  id           smallint primary key default 1 check (id = 1),
  active       boolean not null default false,
  titre_fr     text not null default 'Site en maintenance' check (char_length(titre_fr) between 2 and 100),
  titre_en     text check (char_length(titre_en) <= 100),
  message_fr   text not null default 'Je fais quelques améliorations. Le site revient très vite, merci de votre patience.'
               check (char_length(message_fr) between 2 and 500),
  message_en   text check (char_length(message_en) <= 500),
  retour_prevu date,
  cree_le      timestamptz not null default now(),
  modifie_le   timestamptz not null default now()
);

insert into public.maintenance (id, titre_en, message_en)
values (1, 'Site under maintenance', 'I am making a few improvements. The site will be back very soon, thank you for your patience.')
on conflict (id) do nothing;

create trigger maj_modifie_le before update on public.maintenance
  for each row execute function public.maj_modifie_le();

-- Lecture pour tous (le site doit savoir s'il est en maintenance), modification réservée à l'admin
alter table public.maintenance enable row level security;
-- On retire d'abord les droits donnés automatiquement par Supabase, puis on donne seulement le nécessaire
revoke all on public.maintenance from anon, authenticated;
grant select on public.maintenance to anon, authenticated;
grant update on public.maintenance to authenticated;

create policy "Lecture publique" on public.maintenance
  for select to anon, authenticated using (true);

create policy "Modification admin" on public.maintenance
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));


-- ---------------------------------------------------------------------
-- 3. VISITES (compteur anonyme)
-- ---------------------------------------------------------------------
-- Aucune donnée personnelle : ni adresse IP, ni cookie, ni navigateur.
-- « visiteur » est un identifiant au hasard, recréé chaque jour par le navigateur du visiteur.
-- Une même page vue plusieurs fois le même jour par le même visiteur n'est comptée qu'une fois.
create table public.visites (
  id       bigint generated always as identity primary key,
  jour     date not null default current_date,
  visiteur uuid not null,
  page     text not null check (char_length(page) <= 160 and page ~ '^/[A-Za-z0-9/_-]*$'),
  vue_le   timestamptz not null default now(),
  unique (jour, visiteur, page)
);
create index visites_jour_idx on public.visites (jour desc);

alter table public.visites enable row level security;

-- Le public peut seulement AJOUTER une visite du jour même (jamais lire, modifier ou supprimer)
revoke all on public.visites from anon, authenticated;
grant insert (visiteur, page) on public.visites to anon, authenticated;
grant select, delete on public.visites to authenticated;

create policy "Ajout public d'une visite du jour" on public.visites
  for insert to anon, authenticated
  with check (jour = current_date);

create policy "Lecture admin" on public.visites
  for select to authenticated
  using ((select public.is_admin()));

create policy "Suppression admin" on public.visites
  for delete to authenticated
  using ((select public.is_admin()));

-- Statistiques par jour pour le tableau de bord.
-- « security invoker » : la fonction applique la RLS de la personne qui l'appelle.
-- Un visiteur obtient donc un résultat vide ; seule l'admin voit les chiffres.
create or replace function public.statistiques_visites()
returns table (jour date, visiteurs bigint, pages_vues bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select v.jour, count(distinct v.visiteur), count(*)
  from public.visites v
  group by v.jour
  order by v.jour desc;
$$;

revoke execute on function public.statistiques_visites() from public, anon;
grant execute on function public.statistiques_visites() to authenticated;

commit;

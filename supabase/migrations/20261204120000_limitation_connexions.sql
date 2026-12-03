-- =====================================================================
-- Portfolio d'Aissatou FAYE : limitation des tentatives de connexion à l'Admin (validée le 04/12/2026)
--
-- Après 4 échecs, la connexion est bloquée 5 minutes pour l'appareil / la connexion internet concernés.
-- L'adresse IP n'est jamais enregistrée en clair : seulement son empreinte (calculée par le serveur du site).
--
-- À exécuter UNE fois dans Supabase → SQL Editor (après les migrations précédentes).
-- Tout est dans une transaction : en cas d'erreur, rien n'est modifié.
-- =====================================================================

begin;

create table public.tentatives_connexion (
  cle              text primary key check (cle ~ '^[0-9a-f]{64}$'),  -- empreinte SHA-256 de l'adresse IP
  echecs           integer not null default 0 check (echecs >= 0),
  bloque_jusqua    timestamptz,
  derniere_echec   timestamptz not null default now()
);

-- Personne ne lit ni ne modifie cette table directement (aucune règle RLS = aucun accès) :
-- tout passe par les trois fonctions ci-dessous.
alter table public.tentatives_connexion enable row level security;
revoke all on public.tentatives_connexion from anon, authenticated;

-- 1. Secondes de blocage restantes pour cette empreinte (0 = pas bloquée)
create or replace function public.connexion_bloquee(p_cle text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(greatest(0, ceil(extract(epoch from (t.bloque_jusqua - now()))))::integer, 0)
  from public.tentatives_connexion t
  where t.cle = p_cle and t.bloque_jusqua > now();
$$;

-- 2. Enregistre un échec ; au 4e échec, bloque 5 minutes. Renvoie les secondes de blocage (0 si pas bloquée).
--    Les échecs anciens (plus de 15 minutes) ne comptent plus ; après un blocage, le compteur repart de zéro.
create or replace function public.enregistrer_echec_connexion(p_cle text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_echecs integer;
begin
  if p_cle !~ '^[0-9a-f]{64}$' then
    raise exception 'Empreinte invalide';
  end if;

  insert into public.tentatives_connexion as t (cle, echecs, derniere_echec)
  values (p_cle, 1, now())
  on conflict (cle) do update
    set echecs = case
          when t.bloque_jusqua is not null and t.bloque_jusqua <= now() then 1   -- blocage terminé : on repart
          when t.derniere_echec < now() - interval '15 minutes' then 1            -- échecs trop anciens
          else t.echecs + 1
        end,
        bloque_jusqua = case when t.bloque_jusqua <= now() then null else t.bloque_jusqua end,
        derniere_echec = now()
  returning echecs into v_echecs;

  if v_echecs >= 4 then
    update public.tentatives_connexion
      set bloque_jusqua = now() + interval '5 minutes', echecs = 0
      where cle = p_cle;
    return 300;
  end if;
  return 0;
end;
$$;

-- 3. Remise à zéro après une connexion RÉUSSIE : réservée à l'administratrice connectée
--    (un visiteur ne peut donc pas se débloquer lui-même).
create or replace function public.reinitialiser_tentatives_connexion(p_cle text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select public.is_admin()) then
    raise exception 'Accès refusé';
  end if;
  delete from public.tentatives_connexion where cle = p_cle;
end;
$$;

-- Droits d'exécution : le serveur du site appelle les deux premières avec la clé publique,
-- la troisième seulement avec la session de l'administratrice.
revoke execute on function public.connexion_bloquee(text) from public;
revoke execute on function public.enregistrer_echec_connexion(text) from public;
revoke execute on function public.reinitialiser_tentatives_connexion(text) from public, anon;
grant execute on function public.connexion_bloquee(text) to anon, authenticated;
grant execute on function public.enregistrer_echec_connexion(text) to anon, authenticated;
grant execute on function public.reinitialiser_tentatives_connexion(text) to authenticated;

commit;

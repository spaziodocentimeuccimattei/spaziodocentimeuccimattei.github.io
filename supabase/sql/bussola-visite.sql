-- Eventi di orientamento nella sede del Mattei (open day e simili) e aggancio delle visite ai dati Bussola.
-- Le visite nelle scuole medie arrivano da orientamento_appuntamenti: entrano da sole appena la FS le conferma.
begin;
create table if not exists public.bussola_eventi_sede (
  id uuid primary key default gen_random_uuid(),
  data date not null,
  titolo text not null check (char_length(titolo) between 1 and 120),
  orario text check (orario is null or char_length(orario) <= 60),
  archiviata boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.bussola_eventi_sede enable row level security;
revoke all on public.bussola_eventi_sede from public, anon, authenticated, service_role;
grant select, insert, update on public.bussola_eventi_sede to service_role;
comment on table public.bussola_eventi_sede is 'Open day e altri eventi di orientamento svolti nella sede del Mattei. Non si cancellano: si archiviano.';

alter table public.bussola_eventi_sede add column if not exists orario text check (orario is null or char_length(orario) <= 60);

-- Open day nella sede di Decimomannu (indicati da Salvatore Picconi, 11/12/2026).
insert into public.bussola_eventi_sede (data, titolo, orario)
select v.data, v.titolo, v.orario from (values ('2026-12-11'::date, 'Open day a scuola', '15:00–19:00'), ('2027-01-26'::date, 'Open day a scuola', 'Mattina')) v(data, titolo, orario)
where not exists (select 1 from public.bussola_eventi_sede e where e.data = v.data and e.titolo = v.titolo);

-- Per ogni giorno con una visita confermata o un evento in sede: che cosa c'era e che cosa è successo nella Bussola.
-- I numeri contano chi ha aperto la Bussola per la prima volta quel giorno (data di creazione del partecipante).
create or replace function public.bussola_visite(p_dal text default '', p_al text default '')
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $fn$
with ev as (
  select a.data, s.comune || ' · ' || s.etichetta as luogo,
    case a.tipo when 'aule' then 'Incontro in classe' else 'Stand all''open day della scuola media' end as tipo,
    'scuola_media' as dove
  from public.orientamento_appuntamenti a join public.orientamento_scuole s on s.id = a.scuola_id
  where a.stato = 'confermata' and not a.archiviata
  union
  select e.data, 'IIS Meucci-Mattei · Decimomannu', e.titolo || coalesce(' · ' || e.orario, ''), 'sede'
  from public.bussola_eventi_sede e where not e.archiviata
),
evf as (
  select * from ev
  where (p_dal = '' or data >= nullif(p_dal, '')::date) and (p_al = '' or data <= nullif(p_al, '')::date)
),
p as (
  select pr.corso, pr.partecipante_id, (pa.created_at at time zone 'Europe/Rome')::date as g,
    case when pr.corso = 'ssas' then coalesce(pr.payload->'caseJourney' ? 'attestato', false) else pr.payload ? 'attestato' end as att
  from public.bussola_v2_progetti pr join public.bussola_v2_partecipanti pa on pa.id = pr.partecipante_id
  where not (pr.payload::text ilike '%[PROVA%' or pr.payload ? 'test_run')
),
q as (
  select (pa.created_at at time zone 'Europe/Rome')::date as g,
    (select count(*) from jsonb_each(qq.payload->'answers') e where e.value <> 'null'::jsonb) as n
  from public.bussola_v2_questionari qq join public.bussola_v2_partecipanti pa on pa.id = qq.partecipante_id
),
giorni as (select distinct data from evf)
select coalesce(jsonb_agg(x order by x.data), '[]'::jsonb) from (
  select to_char(d.data, 'YYYY-MM-DD') as data,
    d.data > (now() at time zone 'Europe/Rome')::date as futura,
    (select jsonb_agg(jsonb_build_object('luogo', luogo, 'tipo', tipo, 'dove', dove) order by dove desc, luogo) from evf where evf.data = d.data) as eventi,
    (select count(distinct partecipante_id) from p where p.g = d.data)::int as dispositivi,
    (select count(*) from p where p.g = d.data)::int as attivita,
    (select count(*) from p where p.g = d.data and p.att)::int as concluse,
    (select count(*) from q where q.g = d.data and q.n >= 11)::int as questionari_completi,
    (select count(*) from public.bussola_feedback_attivita f where f.giorno = d.data)::int as pareri,
    (select count(*) from public.bussola_feedback_attivita f where f.giorno = d.data and f.intenzione = 'si')::int as pareri_si,
    (select coalesce(jsonb_object_agg(c, n), '{}'::jsonb) from (
       select case corso when 'ssas' then 'SSAS' when 'afm' then 'AFM' when 'turismo' then 'Turismo' when 'cat' then 'CAT' when 'sia' then 'SIA' end as c, count(*) as n
       from p where p.g = d.data group by 1) pc) as per_indirizzo
  from giorni d
) x;
$fn$;

revoke all on function public.bussola_visite(text, text) from public, anon, authenticated;
grant execute on function public.bussola_visite(text, text) to service_role;
-- Il report della FS riceve queste righe nella chiave 'visite' di public.bussola_report (vedi bussola-report.sql).
commit;

-- Report Bussola per la Funzione Strumentale: solo conteggi aggregati, nessun dato personale.
-- Lettura sola; eseguibile soltanto dal backend (service_role) tramite la funzione Edge bussola-report.
create or replace function public.bussola_report(p_dal text default '', p_al text default '')
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $fn$
select jsonb_build_object(
  'kpi', (select to_jsonb(x) from (
with p as (
  select corso, partecipante_id, payload, updated_at,
    (payload::text ilike '%[PROVA%' or payload ? 'test_run') as test,
    case when corso = 'ssas' then coalesce(payload->'caseJourney' ? 'attestato', false) else payload ? 'attestato' end as att,
    case when corso = 'ssas' then coalesce(jsonb_array_length(payload->'caseJourney'->'done'), 0)
         else jsonb_array_length(coalesce(payload->'done', '[]'::jsonb)) end as fatti,
    case when corso in ('ssas', 'turismo') then 5 else 10 end as passi
  from public.bussola_v2_progetti
  where (p_dal = '' or (updated_at at time zone 'Europe/Rome')::date >= nullif(p_dal, '')::date)
    and (p_al = '' or (updated_at at time zone 'Europe/Rome')::date <= nullif(p_al, '')::date)
),
pa as (select distinct partecipante_id from p where not test),
qa as (select partecipante_id, (select count(*) from jsonb_each(q.payload->'answers') e where e.value <> 'null'::jsonb) as n
       from public.bussola_v2_questionari q
       where (p_dal = '' or (q.updated_at at time zone 'Europe/Rome')::date >= nullif(p_dal, '')::date) and (p_al = '' or (q.updated_at at time zone 'Europe/Rome')::date <= nullif(p_al, '')::date))
select
  (select count(*) from (select partecipante_id from pa union select partecipante_id from qa where n > 0) u)::int as partecipanti,
  (select count(*) from pa)::int as con_attivita,
  (select count(distinct partecipante_id) from p where att and not test)::int as con_attestato,
  (select count(*) from p where not test)::int as attivita,
  (select count(*) from p where att and not test)::int as concluse,
  (select count(*) from p where not test and (att or fatti >= passi))::int as finite,
  (select round(100.0 * count(*) filter (where att or fatti >= passi) / nullif(count(*), 0)) from p where not test)::int as perc_finite,
  (select count(*) from qa where n > 0)::int as questionari_iniziati,
  (select count(*) from qa where n >= 11)::int as questionari_completi,
  (select to_char(max(updated_at) at time zone 'Europe/Rome', 'DD/MM/YYYY HH24:MI') from p) as aggiornato
) x),
  'corsi', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
with p as (
  select corso, partecipante_id, payload, updated_at,
    (payload::text ilike '%[PROVA%' or payload ? 'test_run') as test,
    case when corso = 'ssas' then coalesce(payload->'caseJourney' ? 'attestato', false) else payload ? 'attestato' end as att,
    case when corso = 'ssas' then coalesce(jsonb_array_length(payload->'caseJourney'->'done'), 0)
         else jsonb_array_length(coalesce(payload->'done', '[]'::jsonb)) end as fatti,
    case when corso in ('ssas', 'turismo') then 5 else 10 end as passi
  from public.bussola_v2_progetti
  where (p_dal = '' or (updated_at at time zone 'Europe/Rome')::date >= nullif(p_dal, '')::date)
    and (p_al = '' or (updated_at at time zone 'Europe/Rome')::date <= nullif(p_al, '')::date)
)
select case corso when 'ssas' then 'SSAS' when 'afm' then 'AFM' when 'turismo' then 'Turismo' when 'cat' then 'CAT' when 'sia' then 'SIA' else corso end as indirizzo,
  (array_position(array['ssas','afm','turismo','cat','sia'], corso))::int as ordine,
  count(*) filter (where att)::int as concluse,
  count(*) filter (where not att and fatti >= passi)::int as senza_attestato,
  count(*) filter (where not att and fatti > 0 and fatti < passi)::int as a_meta,
  count(*) filter (where not att and fatti = 0)::int as mai_iniziate,
  count(*)::int as totale
from p where not test
group by corso order by 2
) x),
  'giorni', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
with p as (
  select corso, partecipante_id, payload, updated_at,
    (payload::text ilike '%[PROVA%' or payload ? 'test_run') as test,
    case when corso = 'ssas' then coalesce(payload->'caseJourney' ? 'attestato', false) else payload ? 'attestato' end as att,
    case when corso = 'ssas' then coalesce(jsonb_array_length(payload->'caseJourney'->'done'), 0)
         else jsonb_array_length(coalesce(payload->'done', '[]'::jsonb)) end as fatti,
    case when corso in ('ssas', 'turismo') then 5 else 10 end as passi
  from public.bussola_v2_progetti
  where (p_dal = '' or (updated_at at time zone 'Europe/Rome')::date >= nullif(p_dal, '')::date)
    and (p_al = '' or (updated_at at time zone 'Europe/Rome')::date <= nullif(p_al, '')::date)
)
select to_char((updated_at at time zone 'Europe/Rome')::date, 'YYYY-MM-DD') as giorno, count(*)::int as attivita
from p where not test group by 1 order by 1
) x),
  'scelte', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
with p as (
  select corso, partecipante_id, payload, updated_at,
    (payload::text ilike '%[PROVA%' or payload ? 'test_run') as test,
    case when corso = 'ssas' then coalesce(payload->'caseJourney' ? 'attestato', false) else payload ? 'attestato' end as att,
    case when corso = 'ssas' then coalesce(jsonb_array_length(payload->'caseJourney'->'done'), 0)
         else jsonb_array_length(coalesce(payload->'done', '[]'::jsonb)) end as fatti,
    case when corso in ('ssas', 'turismo') then 5 else 10 end as passi
  from public.bussola_v2_progetti
  where (p_dal = '' or (updated_at at time zone 'Europe/Rome')::date >= nullif(p_dal, '')::date)
    and (p_al = '' or (updated_at at time zone 'Europe/Rome')::date <= nullif(p_al, '')::date)
),
r as (
  select 'SSAS' as indirizzo, 1 as ordine, x.* from p, lateral (values
    ('Tema scelto', 1, payload->'caseJourney'->'health'->>'title'),
    ('Servizio proposto', 2, payload->'caseJourney'->'service'->>'name'),
    ('Come apre il dialogo', 3, case payload->'caseJourney'->'relation'->>'opening' when 'difficolta' then 'Parte dalla difficoltà' when 'desiderio' then 'Parte dal desiderio' else payload->'caseJourney'->'relation'->>'opening' end),
    ('Prodotto creativo', 4, payload->'caseJourney'->'creative'->>'title')
  ) as x(domanda, ord_domanda, scelta)
  where corso = 'ssas' and att and not test
  union all
  select 'AFM', 2, x.* from p, lateral (values
    ('Idea lanciata', 1, case payload->'choices'->>'offer' when 'creakit' then 'CreaKit · kit per inventare storie' when 'riparti' then 'Riparti · ripara zaini e astucci' when 'segno' then 'Segno · quaderni personalizzati' else payload->'choices'->>'offer' end),
    ('Due lavori in ritardo', 2, case payload->'choices'->>'obstacle' when 'dividi' then 'Due consegne concordate' when 'nuovadata' then 'Nuova data per tutti' when 'alternativa' then 'Materiale alternativo' else payload->'choices'->>'obstacle' end),
    ('Quando consegni', 3, case payload->'choices'->>'agreement' when 'insieme' then 'Data concordata insieme' when 'unica' then 'Consegna unica in 7 giorni' when 'prova' then 'Prima una prova' else payload->'choices'->>'agreement' end),
    ('Il cliente vuole di più', 4, case payload->'choices'->>'amendment' when 'separata' then 'Proposta aggiuntiva separata' when 'piccola' then 'Adattamento limitato' when 'iniziale' then 'Solo il lavoro concordato' else payload->'choices'->>'amendment' end),
    ('I soldi in cassa non bastano', 5, case payload->'choices'->>'payment' when 'anticipo' then 'Chiede un anticipo' when 'dopo' then 'Paga i costi dopo' else payload->'choices'->>'payment' end),
    ('Tono del manifesto', 6, case payload->'choices'->>'tone' when 'chiaro' then 'Mostra come funziona' when 'incontro' then 'Apre una conversazione' when 'storia' then 'Racconta il valore' else payload->'choices'->>'tone' end)
  ) as x(domanda, ord_domanda, scelta)
  where corso = 'afm' and att and not test
  union all
  select 'Turismo', 3, x.* from p, lateral (values
    ('Luogo', 1, case payload->'choices'->>'place' when 'museo' then 'Il museo dei viaggi' when 'laguna' then 'La laguna dei riflessi' when 'bottega' then 'La bottega delle trame' else payload->'choices'->>'place' end),
    ('Programma della visita', 2, case payload->'choices'->>'plan' when 'crea' then 'Mani e storie' when 'indaga' then 'Tracce da collegare' when 'racconta' then 'Uno sguardo diverso' else payload->'choices'->>'plan' end),
    ('Se piove', 3, case payload->'choices'->>'terms' when 'coperto' then 'Alternativa al coperto' when 'rinvio' then 'Nuova data' when 'rimborso' then 'Annullamento con rimborso' else payload->'choices'->>'terms' end),
    ('Servizio extra', 4, case payload->'choices'->>'service' when 'entrambi' then 'Lingue e materiali' when 'lingue' then 'Incontro in due lingue' when 'kit' then 'Materiali per creare' else payload->'choices'->>'service' end),
    ('Tono dell''invito', 5, case payload->'choices'->>'tone' when 'scoperta' then 'Fa nascere curiosità' when 'azione' then 'Invita a partecipare' when 'incontro' then 'Mette al centro le persone' else payload->'choices'->>'tone' end)
  ) as x(domanda, ord_domanda, scelta)
  where corso = 'turismo' and att and not test
  union all
  select 'CAT', 4, x.* from p, lateral (values
    ('Isolamento', 1, case payload->'mission'->'runs'->-1->>'insulation' when 'isolamento-minerale' then 'Minerale' when 'isolamento-sughero' then 'Sughero' when 'isolamento-assente' then 'Nessuno' else payload->'mission'->'runs'->-1->>'insulation' end),
    ('Infissi', 2, case payload->'mission'->'runs'->-1->>'windows' when 'infissi-doppi' then 'Doppi' when 'infissi-tripli' then 'Tripli' when 'infissi-attuali' then 'Lasciati quelli attuali' else payload->'mission'->'runs'->-1->>'windows' end),
    ('Finitura', 3, case payload->'mission'->'runs'->-1->>'finish' when 'finitura-bassovoc' then 'A basse emissioni' when 'finitura-base' then 'Base' else payload->'mission'->'runs'->-1->>'finish' end)
  ) as x(domanda, ord_domanda, scelta)
  where corso = 'cat' and att and not test
)
select indirizzo, ordine, domanda, ord_domanda, scelta, count(*)::int as n
from r where coalesce(scelta, '') <> ''
group by 1, 2, 3, 4, 5
order by ordine, ord_domanda, n desc
) x),
  'sia', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
with p as (
  select corso, partecipante_id, payload, updated_at,
    (payload::text ilike '%[PROVA%' or payload ? 'test_run') as test,
    case when corso = 'ssas' then coalesce(payload->'caseJourney' ? 'attestato', false) else payload ? 'attestato' end as att,
    case when corso = 'ssas' then coalesce(jsonb_array_length(payload->'caseJourney'->'done'), 0)
         else jsonb_array_length(coalesce(payload->'done', '[]'::jsonb)) end as fatti,
    case when corso in ('ssas', 'turismo') then 5 else 10 end as passi
  from public.bussola_v2_progetti
  where (p_dal = '' or (updated_at at time zone 'Europe/Rome')::date >= nullif(p_dal, '')::date)
    and (p_al = '' or (updated_at at time zone 'Europe/Rome')::date <= nullif(p_al, '')::date)
)
select f.fase, f.ordine, round(avg(jsonb_array_length(coalesce(p.payload->f.chiave->'runs', '[]'::jsonb)))::numeric, 1)::float8 as prove_medie,
  count(*)::int as lavori
from p, (values ('Interfaccia', 1, 'ui'), ('Processo', 2, 'process'), ('Permessi', 3, 'access'), ('Programma', 4, 'program')) as f(fase, ordine, chiave)
where p.corso = 'sia' and p.att and not p.test
group by 1, 2 order by 2
) x),
  'cat', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
with p as (
  select corso, partecipante_id, payload, updated_at,
    (payload::text ilike '%[PROVA%' or payload ? 'test_run') as test,
    case when corso = 'ssas' then coalesce(payload->'caseJourney' ? 'attestato', false) else payload ? 'attestato' end as att,
    case when corso = 'ssas' then coalesce(jsonb_array_length(payload->'caseJourney'->'done'), 0)
         else jsonb_array_length(coalesce(payload->'done', '[]'::jsonb)) end as fatti,
    case when corso in ('ssas', 'turismo') then 5 else 10 end as passi
  from public.bussola_v2_progetti
  where (p_dal = '' or (updated_at at time zone 'Europe/Rome')::date >= nullif(p_dal, '')::date)
    and (p_al = '' or (updated_at at time zone 'Europe/Rome')::date <= nullif(p_al, '')::date)
),
c as (select payload->'mission'->'runs' as r from p where corso = 'cat' and att and not test and jsonb_array_length(coalesce(payload->'mission'->'runs', '[]'::jsonb)) > 0)
select count(*)::int as lavori,
  round(avg((r->-1->>'reduction')::numeric))::int as riduzione_media,
  max((r->-1->>'reduction')::int) as riduzione_max,
  count(*) filter (where (r->-1->>'total')::numeric <= (r->-1->>'budget')::numeric)::int as nel_budget,
  round(avg(jsonb_array_length(r))::numeric, 1)::float8 as tentativi_medi
from c
) x),
  'questionario', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
with m(codice, domanda, ord_domanda, ord_opzione, opzione, indirizzo) as (values
  ('curiosita-1', 'Che cosa ti incuriosisce', 1, 1, 'Persone e benessere', 'SSAS'),
  ('curiosita-2', 'Che cosa ti incuriosisce', 1, 2, 'Spazi da immaginare', 'CAT'),
  ('curiosita-3', 'Che cosa ti incuriosisce', 1, 3, 'Soldi e scelte quotidiane', 'AFM'),
  ('curiosita-4', 'Che cosa ti incuriosisce', 1, 4, 'App e informazioni', 'SIA'),
  ('curiosita-5', 'Che cosa ti incuriosisce', 1, 5, 'Lingue e luoghi', 'Turismo'),
  ('video-1', 'Un video da guardare', 2, 1, 'Un luogo e le sue storie', 'Turismo'),
  ('video-2', 'Un video da guardare', 2, 2, 'Dentro un’azienda', 'AFM'),
  ('video-3', 'Un video da guardare', 2, 3, 'Il perché dei prezzi', 'AFM'),
  ('video-4', 'Un video da guardare', 2, 4, 'Dal problema al programma', 'SIA'),
  ('video-5', 'Un video da guardare', 2, 5, 'Lingue e culture', 'Turismo'),
  ('imparare-1', 'Qualcosa da imparare', 3, 1, 'Ascoltare le persone', 'SSAS'),
  ('imparare-2', 'Qualcosa da imparare', 3, 2, 'Il lavoro in un’impresa', 'AFM'),
  ('imparare-3', 'Qualcosa da imparare', 3, 3, 'Dare forma agli spazi', 'CAT'),
  ('imparare-4', 'Qualcosa da imparare', 3, 4, 'Comunicare oltre i confini', 'Turismo'),
  ('imparare-5', 'Qualcosa da imparare', 3, 5, 'I servizi del tuo paese', 'SSAS'),
  ('domande-1', 'Una domanda da approfondire', 4, 1, 'Riparare o comprare?', 'AFM'),
  ('domande-2', 'Una domanda da approfondire', 4, 2, 'Come trova una risposta un’app?', 'SIA'),
  ('domande-3', 'Una domanda da approfondire', 4, 3, 'Dalle misure al disegno', 'CAT'),
  ('domande-4', 'Una domanda da approfondire', 4, 4, 'A chi servono i servizi?', 'SSAS'),
  ('domande-5', 'Una domanda da approfondire', 4, 5, 'Dall’ordine alla consegna', 'AFM'),
  ('visita-interessi-1', 'Durante una visita', 5, 1, 'La storia del luogo', 'Turismo'),
  ('visita-interessi-2', 'Durante una visita', 5, 2, 'Edifici, strade e mappe', 'CAT'),
  ('visita-interessi-3', 'Durante una visita', 5, 3, 'Raccontarlo in un’altra lingua', 'Turismo'),
  ('visita-interessi-4', 'Durante una visita', 5, 4, 'Prezzi, tempi e trasporti', 'AFM'),
  ('visita-interessi-5', 'Durante una visita', 5, 5, 'Una visita aperta a tutti', 'SSAS'),
  ('computer-1', 'Al computer', 6, 1, 'Mettere in ordine i dati', 'SIA'),
  ('computer-2', 'Al computer', 6, 2, 'Come lavora un programma', 'SIA'),
  ('computer-3', 'Al computer', 6, 3, 'Spiegare con parole e immagini', 'Turismo'),
  ('computer-4', 'Al computer', 6, 4, 'Un oggetto in tre dimensioni', 'CAT'),
  ('computer-5', 'Al computer', 6, 5, 'Confrontare prodotti e costi', 'AFM'),
  ('libro-1', 'Una pagina da leggere', 7, 1, 'Persone e culture diverse', 'Turismo'),
  ('libro-2', 'Una pagina da leggere', 7, 2, 'Il disegno di un edificio', 'CAT'),
  ('libro-3', 'Una pagina da leggere', 7, 3, 'Che cosa racconta un grafico', 'SIA'),
  ('libro-4', 'Una pagina da leggere', 7, 4, 'Da bambini ad anziani', 'SSAS'),
  ('libro-5', 'Una pagina da leggere', 7, 5, 'La storia di un’impresa', 'AFM'),
  ('futuro-1', 'Da che cosa partire alle superiori', 8, 1, 'Luoghi e ambiente che cambiano', 'CAT'),
  ('futuro-2', 'Da che cosa partire alle superiori', 8, 2, 'Soldi e tempo senza sprechi', 'AFM'),
  ('futuro-3', 'Da che cosa partire alle superiori', 8, 3, 'Stare bene, aiutare', 'SSAS'),
  ('futuro-4', 'Da che cosa partire alle superiori', 8, 4, 'Dati e strumenti digitali', 'SIA'),
  ('futuro-5', 'Da che cosa partire alle superiori', 8, 5, 'Lavorare in squadra', 'AFM'),
  ('materie-1', 'Materie da scoprire', 9, 1, 'Economia e diritto', 'AFM'),
  ('materie-2', 'Materie da scoprire', 9, 2, 'Informatica ed economia', 'SIA'),
  ('materie-3', 'Materie da scoprire', 9, 3, 'Lingue, arte e geografia', 'Turismo'),
  ('materie-4', 'Materie da scoprire', 9, 4, 'Psicologia, salute e attività', 'SSAS'),
  ('materie-5', 'Materie da scoprire', 9, 5, 'Progettazione e topografia', 'CAT'),
  ('predisposizioni-1', 'Un modo di fare che riconosci', 10, 1, 'Confrontare spese e vantaggi', 'AFM'),
  ('predisposizioni-2', 'Un modo di fare che riconosci', 10, 2, 'Trovare l’errore al computer', 'SIA'),
  ('predisposizioni-3', 'Un modo di fare che riconosci', 10, 3, 'Raccontare in un’altra lingua', 'Turismo'),
  ('predisposizioni-4', 'Un modo di fare che riconosci', 10, 4, 'Accorgermi di chi resta fuori', 'SSAS'),
  ('predisposizioni-5', 'Un modo di fare che riconosci', 10, 5, 'Fare uno schizzo con le misure', 'CAT'),
  ('sogni-1', 'Un piccolo sogno', 11, 1, 'Avviare una piccola attività', 'AFM'),
  ('sogni-2', 'Un piccolo sogno', 11, 2, 'Creare una soluzione digitale', 'SIA'),
  ('sogni-3', 'Un piccolo sogno', 11, 3, 'Accogliere chi viene da lontano', 'Turismo'),
  ('sogni-4', 'Un piccolo sogno', 11, 4, 'Aiutare chi è in difficoltà', 'SSAS'),
  ('sogni-5', 'Un piccolo sogno', 11, 5, 'Trasformare un luogo', 'CAT'),
  ('aspirazioni-1', 'Che cosa vorresti saper fare', 12, 1, 'Gestire conti e costi', 'AFM'),
  ('aspirazioni-2', 'Che cosa vorresti saper fare', 12, 2, 'Creare un programma che funziona', 'SIA'),
  ('aspirazioni-3', 'Che cosa vorresti saper fare', 12, 3, 'Far conoscere un territorio', 'Turismo'),
  ('aspirazioni-4', 'Che cosa vorresti saper fare', 12, 4, 'Capire e aiutare le persone', 'SSAS'),
  ('aspirazioni-5', 'Che cosa vorresti saper fare', 12, 5, 'Misurare e progettare', 'CAT')),
a as (select e.value #>> '{}' as codice from public.bussola_v2_questionari q, jsonb_each(q.payload->'answers') e where e.value <> 'null'::jsonb and (p_dal = '' or (q.updated_at at time zone 'Europe/Rome')::date >= nullif(p_dal, '')::date) and (p_al = '' or (q.updated_at at time zone 'Europe/Rome')::date <= nullif(p_al, '')::date))
select m.domanda, m.ord_domanda, m.ord_opzione, m.opzione, m.indirizzo, count(a.codice)::int as n
from m left join a using (codice)
group by 1, 2, 3, 4, 5 order by 2, 3
) x),
  'prevalente', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
with m(codice, domanda, ord_domanda, ord_opzione, opzione, indirizzo) as (values
  ('curiosita-1', 'Che cosa ti incuriosisce', 1, 1, 'Persone e benessere', 'SSAS'),
  ('curiosita-2', 'Che cosa ti incuriosisce', 1, 2, 'Spazi da immaginare', 'CAT'),
  ('curiosita-3', 'Che cosa ti incuriosisce', 1, 3, 'Soldi e scelte quotidiane', 'AFM'),
  ('curiosita-4', 'Che cosa ti incuriosisce', 1, 4, 'App e informazioni', 'SIA'),
  ('curiosita-5', 'Che cosa ti incuriosisce', 1, 5, 'Lingue e luoghi', 'Turismo'),
  ('video-1', 'Un video da guardare', 2, 1, 'Un luogo e le sue storie', 'Turismo'),
  ('video-2', 'Un video da guardare', 2, 2, 'Dentro un’azienda', 'AFM'),
  ('video-3', 'Un video da guardare', 2, 3, 'Il perché dei prezzi', 'AFM'),
  ('video-4', 'Un video da guardare', 2, 4, 'Dal problema al programma', 'SIA'),
  ('video-5', 'Un video da guardare', 2, 5, 'Lingue e culture', 'Turismo'),
  ('imparare-1', 'Qualcosa da imparare', 3, 1, 'Ascoltare le persone', 'SSAS'),
  ('imparare-2', 'Qualcosa da imparare', 3, 2, 'Il lavoro in un’impresa', 'AFM'),
  ('imparare-3', 'Qualcosa da imparare', 3, 3, 'Dare forma agli spazi', 'CAT'),
  ('imparare-4', 'Qualcosa da imparare', 3, 4, 'Comunicare oltre i confini', 'Turismo'),
  ('imparare-5', 'Qualcosa da imparare', 3, 5, 'I servizi del tuo paese', 'SSAS'),
  ('domande-1', 'Una domanda da approfondire', 4, 1, 'Riparare o comprare?', 'AFM'),
  ('domande-2', 'Una domanda da approfondire', 4, 2, 'Come trova una risposta un’app?', 'SIA'),
  ('domande-3', 'Una domanda da approfondire', 4, 3, 'Dalle misure al disegno', 'CAT'),
  ('domande-4', 'Una domanda da approfondire', 4, 4, 'A chi servono i servizi?', 'SSAS'),
  ('domande-5', 'Una domanda da approfondire', 4, 5, 'Dall’ordine alla consegna', 'AFM'),
  ('visita-interessi-1', 'Durante una visita', 5, 1, 'La storia del luogo', 'Turismo'),
  ('visita-interessi-2', 'Durante una visita', 5, 2, 'Edifici, strade e mappe', 'CAT'),
  ('visita-interessi-3', 'Durante una visita', 5, 3, 'Raccontarlo in un’altra lingua', 'Turismo'),
  ('visita-interessi-4', 'Durante una visita', 5, 4, 'Prezzi, tempi e trasporti', 'AFM'),
  ('visita-interessi-5', 'Durante una visita', 5, 5, 'Una visita aperta a tutti', 'SSAS'),
  ('computer-1', 'Al computer', 6, 1, 'Mettere in ordine i dati', 'SIA'),
  ('computer-2', 'Al computer', 6, 2, 'Come lavora un programma', 'SIA'),
  ('computer-3', 'Al computer', 6, 3, 'Spiegare con parole e immagini', 'Turismo'),
  ('computer-4', 'Al computer', 6, 4, 'Un oggetto in tre dimensioni', 'CAT'),
  ('computer-5', 'Al computer', 6, 5, 'Confrontare prodotti e costi', 'AFM'),
  ('libro-1', 'Una pagina da leggere', 7, 1, 'Persone e culture diverse', 'Turismo'),
  ('libro-2', 'Una pagina da leggere', 7, 2, 'Il disegno di un edificio', 'CAT'),
  ('libro-3', 'Una pagina da leggere', 7, 3, 'Che cosa racconta un grafico', 'SIA'),
  ('libro-4', 'Una pagina da leggere', 7, 4, 'Da bambini ad anziani', 'SSAS'),
  ('libro-5', 'Una pagina da leggere', 7, 5, 'La storia di un’impresa', 'AFM'),
  ('futuro-1', 'Da che cosa partire alle superiori', 8, 1, 'Luoghi e ambiente che cambiano', 'CAT'),
  ('futuro-2', 'Da che cosa partire alle superiori', 8, 2, 'Soldi e tempo senza sprechi', 'AFM'),
  ('futuro-3', 'Da che cosa partire alle superiori', 8, 3, 'Stare bene, aiutare', 'SSAS'),
  ('futuro-4', 'Da che cosa partire alle superiori', 8, 4, 'Dati e strumenti digitali', 'SIA'),
  ('futuro-5', 'Da che cosa partire alle superiori', 8, 5, 'Lavorare in squadra', 'AFM'),
  ('materie-1', 'Materie da scoprire', 9, 1, 'Economia e diritto', 'AFM'),
  ('materie-2', 'Materie da scoprire', 9, 2, 'Informatica ed economia', 'SIA'),
  ('materie-3', 'Materie da scoprire', 9, 3, 'Lingue, arte e geografia', 'Turismo'),
  ('materie-4', 'Materie da scoprire', 9, 4, 'Psicologia, salute e attività', 'SSAS'),
  ('materie-5', 'Materie da scoprire', 9, 5, 'Progettazione e topografia', 'CAT'),
  ('predisposizioni-1', 'Un modo di fare che riconosci', 10, 1, 'Confrontare spese e vantaggi', 'AFM'),
  ('predisposizioni-2', 'Un modo di fare che riconosci', 10, 2, 'Trovare l’errore al computer', 'SIA'),
  ('predisposizioni-3', 'Un modo di fare che riconosci', 10, 3, 'Raccontare in un’altra lingua', 'Turismo'),
  ('predisposizioni-4', 'Un modo di fare che riconosci', 10, 4, 'Accorgermi di chi resta fuori', 'SSAS'),
  ('predisposizioni-5', 'Un modo di fare che riconosci', 10, 5, 'Fare uno schizzo con le misure', 'CAT'),
  ('sogni-1', 'Un piccolo sogno', 11, 1, 'Avviare una piccola attività', 'AFM'),
  ('sogni-2', 'Un piccolo sogno', 11, 2, 'Creare una soluzione digitale', 'SIA'),
  ('sogni-3', 'Un piccolo sogno', 11, 3, 'Accogliere chi viene da lontano', 'Turismo'),
  ('sogni-4', 'Un piccolo sogno', 11, 4, 'Aiutare chi è in difficoltà', 'SSAS'),
  ('sogni-5', 'Un piccolo sogno', 11, 5, 'Trasformare un luogo', 'CAT'),
  ('aspirazioni-1', 'Che cosa vorresti saper fare', 12, 1, 'Gestire conti e costi', 'AFM'),
  ('aspirazioni-2', 'Che cosa vorresti saper fare', 12, 2, 'Creare un programma che funziona', 'SIA'),
  ('aspirazioni-3', 'Che cosa vorresti saper fare', 12, 3, 'Far conoscere un territorio', 'Turismo'),
  ('aspirazioni-4', 'Che cosa vorresti saper fare', 12, 4, 'Capire e aiutare le persone', 'SSAS'),
  ('aspirazioni-5', 'Che cosa vorresti saper fare', 12, 5, 'Misurare e progettare', 'CAT')),
off(indirizzo, opzioni) as (select indirizzo, count(*) from m group by 1),
a as (select q.partecipante_id as pid, e.value #>> '{}' as codice from public.bussola_v2_questionari q, jsonb_each(q.payload->'answers') e where e.value <> 'null'::jsonb and (p_dal = '' or (q.updated_at at time zone 'Europe/Rome')::date >= nullif(p_dal, '')::date) and (p_al = '' or (q.updated_at at time zone 'Europe/Rome')::date <= nullif(p_al, '')::date)),
completi as (select pid from a group by pid having count(*) >= 11),
s as (select a.pid, m.indirizzo, count(*) as n from a join m using (codice) group by 1, 2),
top as (select pid, indirizzo from (select s.*, rank() over (partition by pid order by n desc) as r from s where pid in (select pid from completi)) x where r = 1),
uniq as (select pid, min(indirizzo) as indirizzo from top group by pid having count(*) = 1),
tot as (select indirizzo, sum(n) as scelte from s group by 1)
select o.indirizzo,
  (array_position(array['SSAS','AFM','Turismo','CAT','SIA'], o.indirizzo))::int as ordine,
  coalesce(t.scelte, 0)::int as scelte, o.opzioni::int as opzioni,
  round(coalesce(t.scelte, 0)::numeric / o.opzioni, 1)::float8 as scelte_per_opzione,
  (select count(*) from uniq u where u.indirizzo = o.indirizzo)::int as prevalente,
  (select count(*) from completi)::int as completi,
  ((select count(*) from completi) - (select count(*) from uniq))::int as pari
from off o left join tot t using (indirizzo) order by 2
) x),
  'parere', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
select coalesce(intenzione, 'non risponde') as intenzione,
  (array_position(array['si','incerto','no','non risponde'], coalesce(intenzione, 'non risponde')))::int as ordine,
  count(*)::int as n,
  min(giorno)::text as dal
from public.bussola_feedback_attivita
where (p_dal = '' or giorno >= nullif(p_dal, '')::date) and (p_al = '' or giorno <= nullif(p_al, '')::date)
group by 1 order by 2
) x),
  'visite', public.bussola_visite(p_dal, p_al)
);
$fn$;

revoke all on function public.bussola_report(text, text) from public, anon, authenticated;
grant execute on function public.bussola_report(text, text) to service_role;

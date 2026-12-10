alter table public.bussola_feedback_attivita
  add column visita_sede boolean,
  add column docenti smallint check (docenti between 0 and 4),
  add column clima smallint check (clima between 1 and 4),
  add column scuola smallint check (scuola between 1 and 4),
  drop constraint bussola_feedback_attivita_check,
  add constraint bussola_feedback_attivita_risposta_check check (
    num_nonnulls(utilita, agio, miglioria, docenti, clima, scuola) > 0
  ),
  add constraint bussola_feedback_attivita_visita_check check (
    case when visita_sede is true then agio is null
    else num_nonnulls(docenti, clima, scuola) = 0 end
  );

comment on column public.bussola_feedback_attivita.docenti is
  'Valori da 1 a 4 per la valutazione. 0 indica che il visitatore non ha parlato con docenti.';

grant insert (visita_sede, docenti, clima, scuola) on table public.bussola_feedback_attivita to anon;

alter table public.bussola_feedback_attivita
  add column orientamento smallint check (orientamento between 1 and 4),
  add column intenzione text check (intenzione in ('si', 'incerto', 'no')),
  drop constraint bussola_feedback_attivita_risposta_check,
  add constraint bussola_feedback_attivita_risposta_check check (
    num_nonnulls(utilita, agio, miglioria, docenti, clima, scuola, orientamento, intenzione) > 0
  );

grant insert (orientamento, intenzione) on table public.bussola_feedback_attivita to anon;

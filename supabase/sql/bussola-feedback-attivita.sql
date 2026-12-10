create table public.bussola_feedback_attivita (
  id uuid primary key,
  giorno date not null default ((now() at time zone 'Europe/Rome')::date),
  attivita text not null check (attivita in ('afm', 'sia', 'turismo', 'ssas', 'cat')),
  utilita smallint check (utilita between 1 and 4),
  agio smallint check (agio between 1 and 4),
  miglioria text check (miglioria in ('istruzioni', 'tempo', 'provare', 'aiuto', 'va_bene')),
  check (utilita is not null or agio is not null or miglioria is not null)
);

comment on table public.bussola_feedback_attivita is
  'Pareri volontari di fine prova. Il codice casuale serve per ritentare un invio e non identifica il partecipante.';

alter table public.bussola_feedback_attivita enable row level security;
revoke all on table public.bussola_feedback_attivita from public, anon, authenticated;
grant insert (id, attivita, utilita, agio, miglioria) on table public.bussola_feedback_attivita to anon;
create policy bussola_feedback_invio on public.bussola_feedback_attivita for insert to anon with check (true);

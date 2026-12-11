# Report Bussola nell'area della Funzione Strumentale

Dall'11/12/2026 la pagina `gestione.html` ha la scheda **Report Bussola**, accanto a «Feedback Open Day».
Si apre solo dopo l'accesso con la password della Funzione Strumentale.

## Che cosa mostra
- Numeri principali: partecipanti, attività aperte, concluse con attestato, questionari completi.
- Come finiscono le attività in ciascun indirizzo (concluse, finite senza attestato, a metà, mai iniziate).
- Le scelte fatte nelle attività concluse, indirizzo per indirizzo (SIA: prove per fase; CAT: budget e consumi).
- Il questionario: indirizzo che emerge e le 12 domande.
- **Visite svolte e open day** (aggiunta l'11/12/2026): una riga per giornata con dove eravamo e quanti hanno
  aperto la Bussola per la prima volta quel giorno (dispositivi, attività, concluse, questionari completi,
  pareri, attività per indirizzo). Le giornate future compaiono come «in programma».
- Calendario generale: attività per giorno, tutti i giorni, con in arancione i giorni di visita o open day.
- Parere finale (intenzione di iscriversi).

## Visite e open day: da dove arrivano
- Visite nelle scuole medie: entrano da sole da `orientamento_appuntamenti` quando la FS le **conferma**
  (`stato = 'confermata'`, non archiviate). Nessun nome di docente, nessuna nota.
- Open day nella sede: tabella `bussola_eventi_sede` (data, titolo, orario; non si cancella, si archivia).
  Al 11/12/2026: 11/12/2026 15:00–19:00 e 26/01/2027 mattina. Per aggiungerne uno serve oggi una riga SQL;
  non c'è ancora un modulo nella pagina.
- I numeri di una giornata contano i partecipanti **creati** quel giorno (primo accesso), non l'ultimo
  salvataggio: così ogni dispositivo conta una sola volta. Se nello stesso giorno ci sono più visite, i
  numeri sono della giornata intera e non si possono dividere tra le scuole.
- SQL in `supabase/sql/bussola-visite.sql` (`public.bussola_visite`, chiamata da `bussola_report` nella chiave `visite`).

## Come si interroga e si scarica
- Periodo: tutto, oggi, ultimi 7 o 30 giorni, questo mese, oppure date a scelta (Dal/Al).
- Il periodo usa il giorno dell'**ultimo salvataggio** di attività e questionari, e il giorno del parere finale.
- **Scarica PDF** apre la stampa (scegliere «Salva come PDF»); il PDF contiene le scelte di tutti e cinque gli indirizzi.
- **Scarica Excel** (un foglio per tabella) e **Scarica CSV** (tutte le tabelle in un file).

## Dati e sicurezza
- Solo numeri aggregati: nessun nome, nessun testo libero, nessun identificativo.
- Funzione Edge `bussola-report` (verify_jwt disattivato come le altre: controlla da sé la sessione chiedendo
  a `orientamento` l'azione `session`; accetta solo `funzione_strumentale`, altrimenti 401/403).
- Funzione SQL `public.bussola_report(p_dal, p_al)` in `supabase/sql/bussola-report.sql`: sola lettura,
  `security definer`, eseguibile solo da `service_role` (revocata a `anon` e `authenticated`).
- Conteggi: un partecipante è un link o dispositivo, non una persona; le prove tecniche (`[PROVA`, `test_run`) sono escluse.
  SSAS: avanzamento e attestato in `caseJourney`.

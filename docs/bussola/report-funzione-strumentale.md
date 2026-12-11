# Report Bussola nell'area della Funzione Strumentale

Dall'11/12/2026 la pagina `gestione.html` ha la scheda **Report Bussola**, accanto a «Feedback Open Day».
Si apre solo dopo l'accesso con la password della Funzione Strumentale.

## Che cosa mostra
- Numeri principali: partecipanti, attività aperte, concluse con attestato, questionari completi.
- Come finiscono le attività in ciascun indirizzo (concluse, finite senza attestato, a metà, mai iniziate).
- Le scelte fatte nelle attività concluse, indirizzo per indirizzo (SIA: prove per fase; CAT: budget e consumi).
- Il questionario: indirizzo che emerge e le 12 domande.
- Attività per giorno e parere finale (intenzione di iscriversi).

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

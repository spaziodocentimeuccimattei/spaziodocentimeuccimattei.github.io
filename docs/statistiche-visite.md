# Statistiche delle visite

Cloudflare Web Analytics misura soltanto le pagine pubbliche di `spaziodocentimeuccimattei.github.io`.

- Pannello: https://dash.cloudflare.com/06088644c6fa999aa7a85d36ac7dca16/web-analytics/overview?siteTag~in=cd39c8bbaacf42419c3487b38f58df70&excludeBots=Yes
- Accesso Cloudflare tramite l'account GitHub di Salvatore.
- Metriche: visite e visualizzazioni di pagina; il periodo si sceglie nel pannello.
- Il conteggio inizia con l'installazione e non ricostruisce le visite precedenti.
- Esclusi: area docenti Bussola, gestione, Commissione Orientamento, finestra relatore e archivio.
- `spa: false` evita di contare come nuove pagine i cambi di schermata della presentazione e delle attività.
- Il token nello snippet è l'identificativo pubblico di raccolta, non una credenziale di accesso al pannello.

Sono possibili mancate rilevazioni se il visitatore blocca gli strumenti di statistiche. Le visite di verifica possono comparire nel conteggio.

Procedura ufficiale: https://developers.cloudflare.com/web-analytics/get-started/

## Pagine di servizio per le famiglie

Il conteggio delle pagine pubbliche include `visite.html`, `iscrizioni.html`
e `scelta.html`. Nel riepilogo settimanale leggere separatamente questi
percorsi e sommare `/` e `/index.html` quando serve il totale della home.
Visite alla guida, clic verso Unica e domande effettivamente inoltrate
sono misure diverse. Il beacon attuale misura le visite e le pagine viste.
Per un confronto con le iscrizioni, usare i totali aggregati della segreteria
per sede e periodo. L’eventuale conteggio di azioni richiede un flusso
di raccolta dedicato. Il testo della domanda inserita nella pagina sulla
scelta resta fuori dalla misurazione.

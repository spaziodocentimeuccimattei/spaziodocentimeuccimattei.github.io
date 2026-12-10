import { csvCell } from './bussola-records-core.mjs?v=20261115-riordino';

const PROVE = [['afm', 'AFM'], ['sia', 'SIA'], ['turismo', 'Turismo'], ['ssas', 'SSAS'], ['cat', 'CAT']];
const SCALA = [[1, 'Per niente'], [2, 'Poco'], [3, 'Abbastanza'], [4, 'Molto']];
const INTENZIONI = [['si', 'Penso di sì'], ['incerto', 'Sto ancora decidendo'], ['no', 'Penso di no']];
const MIGLIORIE = [['istruzioni', 'Istruzioni più chiare'], ['tempo', 'Più tempo'], ['provare', 'Più spazio per provare'], ['aiuto', 'Più aiuto quando mi blocco'], ['va_bene', 'Per me va bene così']];
const DOMANDE = [
  ['utilita', 'Utilità della prova'], ['agio', 'Agio durante la prova'],
  ['docenti', 'Facilità di parlare con i docenti'], ['clima', 'Agio durante la visita'],
  ['scuola', 'Idea della giornata scolastica'], ['orientamento', 'Chiarezza su dove iscriversi'],
];
const percentuale = new Intl.NumberFormat('it-IT', { style: 'percent', maximumFractionDigits: 0 });
const etichetteProve = new Map(PROVE);
const etichetteIntenzioni = new Map(INTENZIONI);
const etichetteMigliorie = new Map(MIGLIORIE);

function distribuzione(risposte, campo, categorie) {
  const conteggi = new Map(categorie.map(([chiave]) => [chiave, 0]));
  for (const risposta of risposte) {
    const valore = risposta[campo];
    if (conteggi.has(valore)) conteggi.set(valore, conteggi.get(valore) + 1);
  }
  const opzioni = categorie.map(([chiave, etichetta]) => [etichetta, conteggi.get(chiave)]);
  return { opzioni, n: opzioni.reduce((totale, [, valore]) => totale + valore, 0) };
}

export function riepilogaFeedback(risposte) {
  const domande = DOMANDE.map(([campo, titolo]) => ({ titolo, ...distribuzione(risposte, campo, SCALA) }));
  return {
    totale: risposte.length,
    inSede: risposte.filter(risposta => risposta.visita_sede === true).length,
    senzaContatto: risposte.filter(risposta => risposta.docenti === 0).length,
    domande,
    intenzioni: distribuzione(risposte, 'intenzione', INTENZIONI),
    migliorie: distribuzione(risposte, 'miglioria', MIGLIORIE),
    prove: distribuzione(risposte, 'attivita', PROVE),
  };
}

function colonneRisposte(risposta) {
  return [
    risposta.giorno, etichetteProve.get(risposta.attivita),
    risposta.visita_sede === null ? '' : risposta.visita_sede ? 'Sì' : 'No',
    risposta.utilita, risposta.agio, risposta.docenti || null,
    risposta.docenti === null ? '' : risposta.docenti === 0 ? 'No' : 'Sì',
    risposta.clima, risposta.scuola, risposta.orientamento,
    etichetteIntenzioni.get(risposta.intenzione), etichetteMigliorie.get(risposta.miglioria),
  ];
}

const TESTATA_RISPOSTE = [
  'Giorno', 'Prova', 'Visita in sede', 'Utilità prova (1–4)', 'Agio nella prova (1–4)',
  'Facilità di parlare con i docenti (1–4)', 'Ha parlato con docenti', 'Agio nella visita (1–4)',
  'Idea della giornata scolastica (1–4)', 'Chiarezza su dove iscriversi (1–4)', 'Intenzione', 'Miglioria',
];

export function csvFeedback(risposte, soloRiepilogo = false) {
  let righe;
  if (soloRiepilogo) {
    const { totale, inSede, senzaContatto, domande, intenzioni, migliorie, prove } = riepilogaFeedback(risposte);
    const gruppi = [...domande, { titolo: 'Intenzione per il prossimo anno', ...intenzioni },
      { titolo: 'Suggerimenti sulla prova', ...migliorie }, { titolo: 'Prove svolte', ...prove }];
    righe = [
      ['Voce', 'Risposta', 'Numero', 'Base valida', 'Quota'],
      ['Questionari', 'Totale', totale, '', ''],
      ['Visita in sede', 'Sì', inSede, '', ''],
      ['Docenti', 'Non ha parlato con docenti', senzaContatto, '', ''],
      ...gruppi.flatMap(({ titolo, n, opzioni }) => opzioni.map(([nome, valore]) =>
        [titolo, nome, valore, n, n ? percentuale.format(valore / n) : ''])),
    ];
  } else {
    righe = [TESTATA_RISPOSTE, ...risposte.map(colonneRisposte)];
  }
  return '\uFEFF' + righe.map(riga => riga.map(csvCell).join(';')).join('\r\n') + '\r\n';
}

function el(tag, testo) {
  const elemento = document.createElement(tag);
  if (testo != null) elemento.textContent = testo;
  return elemento;
}

function tabella(titolo, intestazioni, righe) {
  const contenitore = el('div');
  contenitore.className = 'feedback-bussola-table';
  contenitore.tabIndex = 0;
  contenitore.setAttribute('role', 'region');
  contenitore.setAttribute('aria-label', titolo);
  const tavola = el('table');
  const testata = tavola.createTHead().insertRow();
  for (const nome of intestazioni) {
    const cella = el('th', nome);
    cella.scope = 'col';
    testata.append(cella);
  }
  const corpo = tavola.createTBody();
  for (const [prima, ...valori] of righe) {
    const riga = corpo.insertRow();
    const cella = el('th', prima);
    cella.scope = 'row';
    riga.append(cella, ...valori.map(valore => el('td', valore ?? '—')));
  }
  contenitore.append(tavola);
  return contenitore;
}

function quota(numero, totale) {
  return totale ? `${numero} (${percentuale.format(numero / totale)})` : '—';
}

function mostraRisultati(destinazione, risposte) {
  const { domande, intenzioni, migliorie, prove, senzaContatto } = riepilogaFeedback(risposte);
  const dettagli = el('details');
  dettagli.append(el('summary', 'Apri le risposte anonime'),
    tabella('Risposte anonime', TESTATA_RISPOSTE, risposte.slice(0, 30).map(colonneRisposte)));
  if (risposte.length > 30) dettagli.append(el('p', 'Anteprima di 30 risposte ordinate per giorno. Il CSV comprende tutte quelle della selezione.'));
  destinazione.replaceChildren(
    el('h3', 'Come è andata la visita'),
    tabella('Distribuzione per domanda', ['Domanda', 'Risposte valide', ...SCALA.map(([, nome]) => nome)],
      domande.map(({ titolo, n, opzioni }) => [titolo, n, ...opzioni.map(([, valore]) => quota(valore, n))])),
    el('p', `Le percentuali usano le risposte valide di ciascuna domanda. «Non ho parlato con docenti»: ${senzaContatto}.`),
    el('h3', 'Intenzione per il prossimo anno'),
    tabella('Intenzione per il prossimo anno', ['Risposta', 'Numero e quota'], [
      ...intenzioni.opzioni.map(([nome, numero]) => [nome, quota(numero, intenzioni.n)]),
      ['Senza risposta', risposte.length - intenzioni.n],
    ]),
    el('h3', 'Prove svolte'),
    tabella('Questionari per prova', ['Prova', 'Questionari'], prove.opzioni),
    el('h3', 'Suggerimenti sulla prova'),
    tabella('Suggerimenti sulla prova', ['Suggerimento', 'Numero e quota'],
      migliorie.opzioni.map(([nome, numero]) => [nome, quota(numero, migliorie.n)])),
    dettagli,
  );
}

function scarica(risposte, riepilogo) {
  const url = URL.createObjectURL(new Blob([csvFeedback(risposte, riepilogo)], { type: 'text/csv;charset=utf-8' }));
  const link = el('a');
  link.href = url;
  link.download = `bussola-feedback-${riepilogo ? 'riepilogo' : 'risposte'}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function installaFeedbackBussola({ api, onAuthError }) {
  const form = document.getElementById('feedbackBussolaForm');
  const risultati = document.getElementById('feedbackBussolaResults');
  const stato = document.getElementById('feedbackBussolaStatus');
  const risposteCsv = document.getElementById('feedbackBussolaCsv');
  const riepilogoCsv = document.getElementById('feedbackBussolaSummaryCsv');
  const aggiorna = form.querySelector('button[type="submit"]');
  let risposte = [];
  let controller;

  function svuota() {
    controller?.abort();
    controller = null;
    risposte = [];
    risultati.replaceChildren();
    risposteCsv.disabled = riepilogoCsv.disabled = true;
    aggiorna.disabled = false;
    stato.textContent = '';
  }

  async function carica() {
    svuota();
    if (!form.reportValidity()) return;
    const filtri = Object.fromEntries(new FormData(form));
    const richiesta = new AbortController();
    controller = richiesta;
    stato.textContent = 'Caricamento delle risposte…';
    aggiorna.disabled = true;
    try {
      let dopo = '';
      do {
        const pagina = await api('list_bussola_feedback', { ...filtri, dopo }, richiesta.signal);
        if (richiesta.signal.aborted) return;
        risposte.push(...pagina.risposte);
        dopo = pagina.successivo;
      } while (dopo);
      risposte.sort((a, b) => b.giorno.localeCompare(a.giorno));
      if (risposte.length) {
        const { totale, inSede } = riepilogaFeedback(risposte);
        stato.textContent = `Questionari nella selezione: ${totale}. Con visita in sede: ${inSede}.`;
        mostraRisultati(risultati, risposte);
        risposteCsv.disabled = riepilogoCsv.disabled = false;
      } else {
        stato.textContent = 'Nessuna risposta per questi filtri.';
      }
    } catch (error) {
      if (richiesta.signal.aborted) return;
      risposte = [];
      if (error.status === 401 || error.status === 403) onAuthError(error);
      else stato.textContent = error.message || 'Impossibile caricare le risposte. Riprova.';
    } finally {
      if (controller === richiesta) {
        controller = null;
        aggiorna.disabled = false;
      }
    }
  }

  form.addEventListener('submit', evento => { evento.preventDefault(); carica(); });
  form.addEventListener('change', () => { svuota(); stato.textContent = 'Premi «Aggiorna riepilogo» per applicare i filtri.'; });
  risposteCsv.addEventListener('click', () => scarica(risposte, false));
  riepilogoCsv.addEventListener('click', () => scarica(risposte, true));
  return { apri: carica, pulisci: () => { svuota(); form.reset(); } };
}

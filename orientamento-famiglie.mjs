import { ISCRIZIONI, OPEN_DAY, OPEN_DAY_LOCANDINA, giornoInItalia, prossimiOpenDay } from './orientamento-informazioni.mjs';

const giorno = giornoInItalia();
const prossimi = prossimiOpenDay(giorno);
const dateConfermate = Boolean(ISCRIZIONI.apertura && ISCRIZIONI.chiusura);
const ora = Date.now();
const iscrizioniAperte = dateConfermate && ora >= Date.parse(ISCRIZIONI.apertura) && ora <= Date.parse(ISCRIZIONI.chiusura);
const iscrizioniChiuse = dateConfermate && ora > Date.parse(ISCRIZIONI.chiusura);
const formattaData = data => new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeZone: 'Europe/Rome' }).format(new Date(data));

const header = document.querySelector('.of-header');
const menu = header?.querySelector('.of-menu-toggle');
if (menu) {
  header.dataset.menuReady = '';
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') === 'false')));
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      menu.setAttribute('aria-expanded', 'false');
      menu.focus();
    }
  });
}

const azioneHome = document.querySelector('[data-of-home-action]');
if (azioneHome && iscrizioniAperte) {
  azioneHome.href = 'iscrizioni.html';
  azioneHome.textContent = 'Come iscriversi';
} else if (azioneHome && prossimi.length) {
  azioneHome.textContent = 'Vieni all’Open Day';
}

const appuntamento = document.querySelector('[data-of-next-event]');
if (appuntamento && prossimi.length) {
  const primo = prossimi[0];
  appuntamento.querySelector('time').dateTime = primo.data;
  appuntamento.querySelector('time').textContent = `${primo.giorno} ${primo.testo}`;
  appuntamento.querySelector('[data-of-time]').textContent = primo.orario;
  appuntamento.hidden = false;
}

const elencoVisite = document.querySelector('[data-of-events]');
if (elencoVisite && prossimi.length) {
  for (const evento of prossimi) {
    const voce = document.createElement('li');
    const data = document.createElement('time');
    const ora = document.createElement('span');
    data.dateTime = evento.data;
    data.textContent = `${evento.giorno} ${evento.testo}`;
    ora.textContent = evento.orario;
    voce.append(data, ora);
    elencoVisite.append(voce);
  }
  const poster = document.querySelector('[data-of-poster]');
  poster.hidden = prossimi.length !== OPEN_DAY.length;
  poster.querySelector('a').href = OPEN_DAY_LOCANDINA;
}
if (elencoVisite) {
  const statoVisite = document.querySelector('[data-of-visit-status]');
  statoVisite.hidden = prossimi.length > 0;
  if (!prossimi.length) statoVisite.textContent = 'Puoi chiedere una visita contattando i docenti dell’orientamento.';
}

const statoIscrizioni = document.querySelector('[data-of-enrol-status]');
if (statoIscrizioni && dateConfermate) {
  const titolo = statoIscrizioni.querySelector('strong');
  const descrizione = statoIscrizioni.querySelector('[data-of-enrol-text]');
  if (iscrizioniAperte) {
    titolo.textContent = 'Iscrizioni aperte';
    descrizione.textContent = `Le domande si possono inviare fino al ${formattaData(ISCRIZIONI.chiusura)}. Consulta l’avviso per l’orario di chiusura.`;
    document.querySelector('[data-of-unica]').textContent = 'Vai a Unica per iscriverti';
  } else if (iscrizioniChiuse) {
    titolo.textContent = 'Finestra ordinaria conclusa';
    descrizione.textContent = 'Per sapere come procedere, contatta la segreteria.';
  } else {
    titolo.textContent = 'Date pubblicate';
    descrizione.textContent = `Da ${formattaData(ISCRIZIONI.apertura)} a ${formattaData(ISCRIZIONI.chiusura)}. Consulta l’avviso per gli orari.`;
  }
  document.querySelector('[data-of-enrol-source]').href = ISCRIZIONI.fonte;
}

function apriSezioneCollegata() {
  const anchor = document.getElementById(location.hash.slice(1));
  if (anchor instanceof HTMLDetailsElement) anchor.open = true;
}
apriSezioneCollegata();
window.addEventListener('hashchange', apriSezioneCollegata);

const copia = document.querySelector('[data-of-copy]');
if (copia) {
  const domanda = document.querySelector('#domanda-visita');
  const esito = document.querySelector('#esito-domanda');
  copia.hidden = false;
  copia.addEventListener('click', async () => {
    if (!domanda.value.trim()) {
      esito.textContent = 'Scrivi una domanda da portare con te.';
      domanda.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(domanda.value.trim());
      esito.textContent = 'Domanda copiata. Puoi incollarla nei tuoi appunti.';
    } catch {
      domanda.focus();
      domanda.select();
      esito.textContent = 'La domanda è selezionata. Puoi copiarla dal menu del dispositivo.';
    }
  });
}

if (location.pathname.endsWith('/famiglie.html') && location.hash === '#iscrizione') {
  location.replace('iscrizioni.html');
}

// Date condivise dalla pagina Visite e dalle attività della Bussola.
export const OPEN_DAY = [
  { data: '2026-12-11', giorno: 'Venerdì', testo: '11 dicembre 2026', orario: '15:00–19:00' },
  { data: '2027-01-16', giorno: 'Sabato', testo: '16 gennaio 2027', orario: 'Al mattino, orario da confermare' },
];

export const OPEN_DAY_LUOGO = 'Via Ugo Foscolo 48, Decimomannu';
export const OPEN_DAY_LOCANDINA = 'assets/open-day-mattei-2026-27.png';

// Dall’avviso ministeriale, inserire data e ora con fuso in formato ISO 8601.
export const ISCRIZIONI = {
  apertura: null,
  chiusura: null,
  fonte: 'https://unica.istruzione.gov.it/portale/it/orientamento/iscrizioni',
};

export function giornoInItalia(ora = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(ora);
}

export function prossimiOpenDay(giorno = giornoInItalia()) {
  return OPEN_DAY.filter(evento => evento.data >= giorno);
}

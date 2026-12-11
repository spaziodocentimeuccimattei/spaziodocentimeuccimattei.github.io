// Report Bussola per la Funzione Strumentale (11/12/2026; visite e open day aggiunti lo stesso giorno).
// Solo numeri aggregati: nessun nome, nessun testo libero. I dati arrivano dalla funzione
// Edge `bussola-report`, che ricontrolla la sessione FS e chiama `public.bussola_report`.
import { csvCell } from './bussola-records-core.mjs?v=20261115-riordino';

const CORSI = ['SSAS', 'AFM', 'Turismo', 'CAT', 'SIA'];
const COLORI = { SSAS: '#2a7f62', AFM: '#1f5f99', Turismo: '#c26a1b', CAT: '#7a5aa6', SIA: '#b23a5b' };
const ESITI = [
  ['concluse', 'Concluse con attestato', '#2f8f5b'],
  ['senza_attestato', 'Finite senza attestato', '#e0a526'],
  ['a_meta', 'A metà', '#9fb3bf'],
  ['mai_iniziate', 'Mai iniziate', '#dde6ea'],
];
const INTENZIONI = [['si', 'Sì, penso di iscrivermi', '#2f8f5b'], ['incerto', 'Sto ancora decidendo', '#e0a526'], ['no', 'Penso di no', '#c0504d'], ['non risponde', 'Non risponde', '#c9d3d8']];
const nf = new Intl.NumberFormat('it-IT');
const giornoIt = new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const giorniFa = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
const dataIt = (v) => (v ? giornoIt.format(new Date(`${v}T00:00:00Z`)) : '');
const pct = (n, tot) => (tot ? Math.round((100 * n) / tot) : 0);

export function descriviPeriodo(dal, al) {
  if (!dal && !al) return 'Tutto il periodo';
  if (dal && al && dal === al) return `Il ${dataIt(dal)}`;
  if (dal && al) return `Dal ${dataIt(dal)} al ${dataIt(al)}`;
  return dal ? `Dal ${dataIt(dal)} a oggi` : `Fino al ${dataIt(al)}`;
}

// ---------- tabelle per CSV ed Excel ----------
export function tabelleReport(r) {
  const k = r.kpi || {};
  const t = [];
  t.push({ nome: 'Numeri principali', colonne: ['Voce', 'Valore'], righe: [
    ['Partecipanti (link o dispositivi)', k.partecipanti], ['Partecipanti con almeno un’attività', k.con_attivita],
    ['Partecipanti con almeno un attestato', k.con_attestato], ['Attività aperte', k.attivita],
    ['Attività concluse con attestato', k.concluse], ['Attività portate in fondo (con o senza attestato)', k.finite],
    ['Quota portate in fondo (%)', k.perc_finite], ['Questionari iniziati', k.questionari_iniziati],
    ['Questionari completi (11-12 risposte)', k.questionari_completi], ['Ultimo salvataggio', k.aggiornato],
  ] });
  t.push({ nome: 'Esiti per indirizzo', colonne: ['Indirizzo', 'Totale', ...ESITI.map((e) => e[1])],
    righe: (r.corsi || []).slice().sort((a, b) => a.ordine - b.ordine).map((c) => [c.indirizzo, c.totale, ...ESITI.map((e) => c[e[0]])]) });
  t.push({ nome: 'Scelte nelle attività', colonne: ['Indirizzo', 'Domanda', 'Scelta', 'Lavori conclusi'],
    righe: (r.scelte || []).map((s) => [s.indirizzo, s.domanda, s.scelta, s.n]) });
  t.push({ nome: 'CAT risultati', colonne: ['Lavori', 'Nel budget', 'Taglio consumi medio (%)', 'Taglio massimo (%)', 'Tentativi medi'],
    righe: (r.cat || []).map((c) => [c.lavori, c.nel_budget, c.riduzione_media, c.riduzione_max, c.tentativi_medi]) });
  t.push({ nome: 'SIA prove per fase', colonne: ['Fase', 'Prove in media', 'Lavori'],
    righe: (r.sia || []).map((s) => [s.fase, s.prove_medie, s.lavori]) });
  t.push({ nome: 'Questionario', colonne: ['N.', 'Domanda', 'Opzione', 'Indirizzo collegato', 'Risposte'],
    righe: (r.questionario || []).map((q) => [q.ord_domanda, q.domanda, q.opzione, q.indirizzo, q.n]) });
  t.push({ nome: 'Indirizzo che emerge', colonne: ['Indirizzo', 'Questionari in cui prevale', 'Scelte collegate', 'Opzioni collegate', 'Scelte per opzione'],
    righe: (r.prevalente || []).slice().sort((a, b) => a.ordine - b.ordine).map((p) => [p.indirizzo, p.prevalente, p.scelte, p.opzioni, p.scelte_per_opzione]) });
  t.push({ nome: 'Visite e open day', colonne: ['Giorno', 'Stato', 'Dove e che cosa', 'Dispositivi', 'Attività', 'Concluse', 'Questionari completi', 'Pareri', 'Pareri «sì»', ...CORSI],
    righe: (r.visite || []).map((v) => [v.data, v.futura ? 'In programma' : 'Svolta', (v.eventi || []).map((e) => `${e.luogo} (${e.tipo})`).join('; '),
      v.dispositivi, v.attivita, v.concluse, v.questionari_completi, v.pareri, v.pareri_si, ...CORSI.map((c) => (v.per_indirizzo || {})[c] || 0)]), date: true });
  t.push({ nome: 'Attività per giorno', colonne: ['Giorno', 'Attività'], righe: (r.giorni || []).map((g) => [g.giorno, g.attivita]), date: true });
  t.push({ nome: 'Parere finale', colonne: ['Intenzione di iscriversi', 'Risposte'],
    righe: (r.parere || []).slice().sort((a, b) => a.ordine - b.ordine).map((p) => [(INTENZIONI.find((i) => i[0] === p.intenzione) || [, p.intenzione])[1], p.n]) });
  return t;
}

export function csvReport(r, periodo) {
  const righe = [['Report Bussola'], ['Periodo', periodo], []];
  for (const tab of tabelleReport(r)) {
    righe.push([tab.nome.toUpperCase()], tab.colonne, ...tab.righe, []);
  }
  return '﻿' + righe.map((riga) => riga.map(csvCell).join(';')).join('\r\n') + '\r\n';
}

// ---------- disegno ----------
function card(titolo, sotto) {
  const c = el('section', 'rb-card');
  c.append(el('h3', 'rb-h', titolo));
  if (sotto) c.append(el('p', 'rb-sub', sotto));
  return c;
}
function legenda(voci) {
  const ul = el('ul', 'rb-legend');
  for (const [nome, colore] of voci) {
    const li = el('li');
    const sw = el('span', 'rb-sw'); sw.style.background = colore;
    li.append(sw, nome);
    ul.append(li);
  }
  return ul;
}
function barra(valore, max, colore, titolo) {
  const track = el('div', 'rb-track');
  const b = el('div', 'rb-bar');
  b.style.width = `${max ? Math.max(1, (100 * valore) / max) : 0}%`;
  b.style.background = colore;
  if (titolo) b.title = titolo;
  track.append(b);
  return track;
}
function righeBarre(voci, colore, unita = '') {
  const box = el('div', 'rb-bars');
  const max = Math.max(1, ...voci.map((v) => v.n));
  const tot = voci.reduce((s, v) => s + v.n, 0);
  for (const v of voci) {
    box.append(el('div', 'rb-lab', v.nome),
      barra(v.n, max, v.colore || colore, `${v.nome}: ${v.n}`),
      el('div', 'rb-num', unita ? `${String(v.n).replace('.', ',')} ${unita}` : `${nf.format(v.n)} · ${pct(v.n, tot)}%`));
  }
  return box;
}
function impilata(parti, totale, etichetta) {
  const track = el('div', 'rb-stack');
  track.setAttribute('role', 'img');
  track.setAttribute('aria-label', etichetta);
  for (const p of parti) {
    if (!p.n) continue;
    const s = el('div', 'rb-seg');
    s.style.flex = `${p.n} 0 0`;
    s.style.background = p.colore;
    s.title = `${p.nome}: ${p.n} su ${totale} (${pct(p.n, totale)}%)`;
    if (pct(p.n, totale) >= 8) s.textContent = nf.format(p.n);
    track.append(s);
  }
  return track;
}

const COLORE_VISITA = '#d9822b';
function cardVisite(r) {
  const v = r.visite || [];
  const c = card('Visite svolte e open day', 'Entrano da sole appena una visita viene confermata nel calendario della Commissione. Per ogni giornata: dove eravamo e quanti hanno aperto la Bussola per la prima volta quel giorno.');
  c.dataset.rb = 'visite';
  if (!v.length) { c.append(el('p', 'rb-vuoto', 'Nessuna visita confermata nel periodo scelto.')); return c; }
  const svolte = v.filter((x) => !x.futura);
  const somma = (k) => svolte.reduce((s, x) => s + (x[k] || 0), 0);
  const res = el('div', 'rb-res');
  for (const [n, l] of [[svolte.length, 'giornate svolte'], [v.length - svolte.length, 'in programma'], [somma('dispositivi'), 'dispositivi'], [somma('attivita'), 'attività'], [somma('concluse'), 'concluse'], [somma('questionari_completi'), 'questionari completi']]) {
    const s = el('span'); s.append(el('b', null, nf.format(n)), ` ${l}`); res.append(s);
  }
  c.append(res, legenda([['Attività concluse con attestato', '#2f8f5b'], ['Altre attività', '#9fb3bf'], ['Open day a scuola', COLORE_VISITA]]));
  const max = Math.max(1, ...v.map((x) => x.attivita));
  const lista = el('ol', 'rb-visite');
  for (const x of v) {
    const li = el('li', `rb-visita${x.futura ? ' is-futura' : ''}`);
    const testa = el('div', 'rb-vtesta');
    testa.append(el('strong', 'rb-vdata', dataIt(x.data)));
    for (const e of x.eventi || []) testa.append(el('span', `rb-vtag${e.dove === 'sede' ? ' is-sede' : ''}`, `${e.luogo} · ${e.tipo}`));
    li.append(testa);
    if (x.futura) li.append(el('div', 'rb-vnum', 'In programma: i numeri arrivano dopo la visita.'));
    else if (!x.attivita && !x.questionari_completi) li.append(el('div', 'rb-vnum', 'Nessun nuovo accesso alla Bussola quel giorno.'));
    else {
      const track = el('div', 'rb-vtrack');
      track.style.width = `${Math.max(3, (100 * x.attivita) / max)}%`;
      track.append(impilata([{ nome: 'Concluse con attestato', n: x.concluse, colore: '#2f8f5b' }, { nome: 'Altre attività', n: x.attivita - x.concluse, colore: '#9fb3bf' }], x.attivita, `${x.attivita} attività, ${x.concluse} concluse`));
      const num = el('div', 'rb-vnum');
      const pl = (n, uno, tanti) => (n === 1 ? uno : tanti);
      num.append(el('b', null, nf.format(x.dispositivi)), pl(x.dispositivi, ' dispositivo · ', ' dispositivi · '), el('b', null, nf.format(x.attivita)), ' attività · ',
        el('b', null, nf.format(x.concluse)), pl(x.concluse, ' conclusa · ', ' concluse · '),
        el('b', null, nf.format(x.questionari_completi)), pl(x.questionari_completi, ' questionario completo', ' questionari completi'));
      if (x.pareri) num.append(` · ${nf.format(x.pareri)} ${pl(x.pareri, 'parere', 'pareri')}, ${nf.format(x.pareri_si)} «sì, penso di iscrivermi»`);
      const chips = el('div', 'rb-vchips');
      for (const corso of CORSI) {
        const n = (x.per_indirizzo || {})[corso];
        if (!n) continue;
        const chip = el('span', 'rb-vchip', `${corso} ${n}`);
        chip.style.borderColor = COLORI[corso]; chip.style.color = COLORI[corso];
        chips.append(chip);
      }
      li.append(track, num, chips);
    }
    lista.append(li);
  }
  c.append(lista);
  return c;
}

export function disegnaReport(dest, r, periodo, corsoScelte = 'SSAS') {
  const k = r.kpi || {};
  const out = [];

  const testa = el('div', 'rb-periodo');
  testa.append(el('strong', null, periodo), ` · dati aggiornati all’ultimo salvataggio: ${k.aggiornato || '—'}`);
  out.push(testa);

  const tiles = el('div', 'rb-tiles');
  for (const [v, l, s] of [
    [k.partecipanti, 'Partecipanti', `${nf.format(k.con_attivita || 0)} hanno aperto almeno un’attività`],
    [k.attivita, 'Attività aperte', `nei cinque indirizzi`],
    [k.concluse, 'Concluse con attestato', `${k.perc_finite ?? 0}% portate in fondo (${nf.format(k.finite || 0)})`],
    [k.questionari_completi, 'Questionari completi', `${nf.format(k.questionari_iniziati || 0)} iniziati`],
  ]) {
    const t = el('div', 'rb-tile');
    t.append(el('div', 'rb-k', l), el('div', 'rb-v', nf.format(v || 0)), el('div', 'rb-s', s));
    tiles.append(t);
  }
  out.push(tiles);
  out.push(cardVisite(r));

  // Esiti per indirizzo
  const esiti = card('Come finiscono le attività, per indirizzo', 'Ogni barra è un indirizzo; i colori dicono a che punto sono arrivati.');
  esiti.append(legenda(ESITI.map((e) => [e[1], e[2]])));
  const corsi = (r.corsi || []).slice().sort((a, b) => a.ordine - b.ordine);
  if (!corsi.length) esiti.append(el('p', 'rb-vuoto', 'Nessuna attività nel periodo scelto.'));
  for (const c of corsi) {
    const riga = el('div', 'rb-row');
    riga.append(el('div', 'rb-lab', c.indirizzo),
      impilata(ESITI.map((e) => ({ nome: e[1], n: c[e[0]], colore: e[2] })), c.totale, `${c.indirizzo}: ${c.concluse} concluse su ${c.totale}`),
      el('div', 'rb-num', `${nf.format(c.totale)}`));
    esiti.append(riga);
  }
  out.push(esiti);

  // Scelte nelle attività
  const scelte = card('Che cosa hanno scelto nelle attività', 'Solo i lavori conclusi con attestato.');
  scelte.dataset.rb = 'scelte';
  const ctrl = el('label', 'rb-ctrl', 'Indirizzo ');
  const sel = el('select', 'rb-select');
  sel.dataset.rbCorso = '';
  for (const c of CORSI) { const o = el('option', null, c); o.value = c; sel.append(o); }
  sel.value = corsoScelte;
  ctrl.append(sel);
  scelte.append(ctrl);
  const corpoScelte = el('div', 'rb-grid');
  scelte.append(corpoScelte);
  const disegnaScelte = (corso) => {
    corpoScelte.replaceChildren();
    const colore = COLORI[corso];
    if (corso === 'SIA') {
      const sia = r.sia || [];
      if (!sia.length) { corpoScelte.append(el('p', 'rb-vuoto', 'Nessun lavoro SIA concluso nel periodo.')); return; }
      const b = el('div', 'rb-block');
      b.append(el('h4', null, `Prove in media per fase (${nf.format(sia[0].lavori)} lavori): più prove = fase più faticosa`),
        righeBarre(sia.map((s) => ({ nome: s.fase, n: s.prove_medie })), colore, 'prove'));
      corpoScelte.append(b);
      return;
    }
    if (corso === 'CAT' && (r.cat || [])[0]?.lavori) {
      const c = r.cat[0];
      const res = el('div', 'rb-res');
      for (const [v, l] of [[`${c.nel_budget} su ${c.lavori}`, 'nel budget'], [`${c.riduzione_media}%`, 'consumi tagliati in media'], [`${c.riduzione_max}%`, 'taglio massimo'], [String(c.tentativi_medi).replace('.', ','), 'tentativi in media']]) {
        const s = el('span'); s.append(el('b', null, v), ` ${l}`); res.append(s);
      }
      corpoScelte.append(res);
    }
    const righe = (r.scelte || []).filter((s) => s.indirizzo === corso);
    if (!righe.length) { corpoScelte.append(el('p', 'rb-vuoto', `Nessun lavoro ${corso} concluso nel periodo.`)); return; }
    const domande = new Map();
    for (const s of righe) { if (!domande.has(s.ord_domanda)) domande.set(s.ord_domanda, []); domande.get(s.ord_domanda).push(s); }
    for (const [, rr] of [...domande].sort((a, b) => a[0] - b[0])) {
      const b = el('div', 'rb-block');
      b.append(el('h4', null, rr[0].domanda), righeBarre(rr.sort((a, b2) => b2.n - a.n).map((s) => ({ nome: s.scelta, n: s.n })), colore));
      corpoScelte.append(b);
    }
  };
  sel.addEventListener('change', () => disegnaScelte(sel.value));
  disegnaScelte(sel.value);
  out.push(scelte);

  // Questionario: indirizzo che emerge
  const prev = (r.prevalente || []).slice().sort((a, b) => b.prevalente - a.prevalente);
  const p0 = prev[0] || {};
  const emerge = card('Questionario: verso quale indirizzo portano le risposte',
    `Su ${nf.format(p0.completi || 0)} questionari completi; ${nf.format(p0.pari || 0)} in pari tra due indirizzi.`);
  emerge.append(righeBarre(prev.map((p) => ({ nome: p.indirizzo, n: p.prevalente, colore: COLORI[p.indirizzo] })), '#555'));
  emerge.append(el('p', 'rb-nota', 'Scelte per opzione collegata (tiene conto che AFM ha più opzioni): ' +
    prev.slice().sort((a, b) => b.scelte_per_opzione - a.scelte_per_opzione).map((p) => `${p.indirizzo} ${String(p.scelte_per_opzione).replace('.', ',')}`).join(' · ')));
  out.push(emerge);

  // Le 12 domande
  const dom = card('Le 12 domande del questionario', 'Ogni barra è una domanda; i colori indicano l’indirizzo a cui è collegata ogni risposta.');
  dom.append(legenda(CORSI.map((c) => [c, COLORI[c]])));
  const perDomanda = new Map();
  for (const q of r.questionario || []) { if (!perDomanda.has(q.ord_domanda)) perDomanda.set(q.ord_domanda, []); perDomanda.get(q.ord_domanda).push(q); }
  for (const [n, rr] of [...perDomanda].sort((a, b) => a[0] - b[0])) {
    const tot = rr.reduce((s, q) => s + q.n, 0);
    const top = rr.slice().sort((a, b) => b.n - a.n)[0];
    const q = el('div', 'rb-q');
    q.append(el('div', 'rb-qlab', `${n}. ${rr[0].domanda} — più scelta: ${top.opzione} (${pct(top.n, tot)}%)`),
      impilata(rr.slice().sort((a, b) => a.ord_opzione - b.ord_opzione).map((o) => ({ nome: `${o.opzione} (${o.indirizzo})`, n: o.n, colore: COLORI[o.indirizzo] })), tot, `${rr[0].domanda}: ${rr.map((o) => `${o.opzione} ${o.n}`).join(', ')}`));
    const det = el('details', 'rb-det');
    det.append(el('summary', null, 'Dettaglio risposte'), righeBarre(rr.slice().sort((a, b) => b.n - a.n).map((o) => ({ nome: `${o.opzione} · ${o.indirizzo}`, n: o.n, colore: COLORI[o.indirizzo] })), '#555'));
    q.append(det);
    dom.append(q);
  }
  out.push(dom);

  // Giorni
  const giorni = card('Calendario generale: attività per giorno', 'Tutti i giorni, con o senza visita. Giorno dell’ultimo salvataggio di ogni attività; in arancione i giorni con una visita o un open day.');
  const g = r.giorni || [];
  const giorniVisita = new Map((r.visite || []).filter((x) => !x.futura).map((x) => [x.data, (x.eventi || []).map((e) => e.luogo).join(', ')]));
  if (!g.length) giorni.append(el('p', 'rb-vuoto', 'Nessuna attività nel periodo scelto.'));
  else {
    giorni.append(legenda([['Giorno con visita o open day', COLORE_VISITA], ['Altri giorni', '#2a7f62']]));
    const max = Math.max(...g.map((x) => x.attivita));
    const area = el('div', 'rb-cols');
    for (const x of g) {
      const col = el('div', 'rb-col');
      const visita = giorniVisita.get(x.giorno);
      col.title = `${dataIt(x.giorno)}: ${x.attivita} attività${visita ? ` · ${visita}` : ''}`;
      const b = el('div', 'rb-colbar'); b.style.height = `${Math.max(2, (100 * x.attivita) / max)}%`;
      if (visita) b.style.background = COLORE_VISITA;
      if (x.attivita === max) col.append(el('span', 'rb-colval', String(x.attivita)));
      col.append(b);
      area.append(col);
    }
    giorni.append(area, el('div', 'rb-colaxis', `${dataIt(g[0].giorno)} — ${dataIt(g[g.length - 1].giorno)} · giorno con più attività: ${dataIt(g.find((x) => x.attivita === max).giorno)} (${max})`));
  }
  out.push(giorni);

  // Parere
  const par = (r.parere || []).slice().sort((a, b) => a.ordine - b.ordine);
  const parere = card('Parere a fine attività: intenzione di iscriversi', 'Domanda facoltativa, attiva dal 10/12/2026. Il dettaglio è nella sezione «Feedback Open Day».');
  if (!par.length) parere.append(el('p', 'rb-vuoto', 'Nessuna risposta nel periodo scelto.'));
  else parere.append(righeBarre(par.map((p) => { const i = INTENZIONI.find((x) => x[0] === p.intenzione) || [p.intenzione, p.intenzione, '#999']; return { nome: i[1], n: p.n, colore: i[2] }; }), '#555'));
  out.push(parere);

  const note = el('p', 'rb-nota');
  note.textContent = 'Come si conta: la Bussola è anonima, un partecipante è un link o un dispositivo, non uno studente identificato. Le prove tecniche sono escluse. Il periodo usa il giorno dell’ultimo salvataggio di attività e questionari; le visite usano invece il giorno del primo accesso, così ogni dispositivo conta una volta sola, nel giorno in cui ha cominciato. «Concluse» = attestato generato; «portate in fondo» comprende chi ha fatto tutti i passaggi senza generarlo.';
  out.push(note);

  dest.replaceChildren(...out);
}

const STILE_STAMPA = `
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#163e56;margin:18mm 14mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1{font-size:20px;margin:0 0 4px}h3{font-size:15px;margin:0 0 4px}h4{font-size:12px;margin:8px 0 4px}
details{display:block}details>summary{display:none}details .rb-bars{display:none}
select,.rb-ctrl{display:none}
`;

// Versione da stampare: come la pagina, ma con le scelte di tutti e cinque gli indirizzi.
export function contenutoStampa(report, periodo) {
  const base = document.createElement('div');
  base.className = 'rb-results';
  disegnaReport(base, report, periodo, CORSI[0]);
  const scelteBase = base.querySelector('[data-rb="scelte"]');
  scelteBase.querySelector('.rb-h').textContent = `Che cosa hanno scelto nelle attività · ${CORSI[0]}`;
  let dopo = scelteBase;
  for (const corso of CORSI.slice(1)) {
    const tmp = document.createElement('div');
    disegnaReport(tmp, report, periodo, corso);
    const card = tmp.querySelector('[data-rb="scelte"]');
    card.querySelector('.rb-h').textContent = `Che cosa hanno scelto nelle attività · ${corso}`;
    dopo.after(card);
    dopo = card;
  }
  return base;
}

export function stampaReport(contenuto, periodo) {
  // La finestra si apre subito (dentro il clic, così il browser non la blocca); poi arrivano stili e contenuto.
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.write('<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Report Bussola</title></head><body><p>Preparazione del report…</p></body></html>');
  w.document.close();
  const copia = contenuto.cloneNode(true);
  fetch(new URL('gestione-report-bussola.css?v=20261211c', location.href)).then((r) => r.text()).catch(() => '').then((css) => {
    const d = w.document;
    d.title = `Report Bussola · ${periodo}`;
    const stile = d.createElement('style');
    stile.textContent = css + STILE_STAMPA;
    d.head.append(stile);
    d.body.className = 'rb-print';
    const titolo = d.createElement('h1');
    titolo.textContent = 'Report Bussola · IIS Meucci-Mattei';
    d.body.replaceChildren(titolo, d.importNode(copia, true));
    setTimeout(() => { w.focus(); w.print(); }, 300);
  });
  return true;
}

function scaricaBlob(blob, nome) {
  const url = URL.createObjectURL(blob);
  const a = el('a'); a.href = url; a.download = nome; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function installaReportBussola({ api, onAuthError }) {
  const form = document.getElementById('reportBussolaForm');
  if (!form) return { apri() {}, pulisci() {} };
  const preset = form.elements.periodo, dal = form.elements.dal, al = form.elements.al;
  const risultati = document.getElementById('reportBussolaResults');
  const stato = document.getElementById('reportBussolaStatus');
  const bottoni = ['reportBussolaPdf', 'reportBussolaXlsx', 'reportBussolaCsv'].map((id) => document.getElementById(id));
  const aggiorna = form.querySelector('button[type="submit"]');
  let report = null, periodo = '', controller = null;
  dal.max = al.max = iso(new Date());

  const abilita = (si) => bottoni.forEach((b) => { if (b) b.disabled = !si; });
  function applicaPreset() {
    const oggi = iso(new Date()), v = preset.value;
    const date = { tutto: ['', ''], oggi: [oggi, oggi], '7': [giorniFa(6), oggi], '30': [giorniFa(29), oggi], mese: [oggi.slice(0, 8) + '01', oggi] }[v];
    if (date) { [dal.value, al.value] = date; }
  }

  async function carica() {
    if (!form.reportValidity()) return;
    if (dal.value && al.value && dal.value > al.value) { stato.textContent = 'La data «Dal» viene dopo la data «Al».'; return; }
    controller?.abort();
    const richiesta = new AbortController();
    controller = richiesta;
    abilita(false);
    aggiorna.disabled = true;
    stato.textContent = 'Calcolo del report…';
    try {
      const risposta = await api('report_bussola', { dal: dal.value, al: al.value }, richiesta.signal);
      if (richiesta.signal.aborted) return;
      report = risposta.report;
      periodo = descriviPeriodo(risposta.dal, risposta.al);
      const corso = risultati.querySelector('[data-rb-corso]')?.value || 'SSAS';
      disegnaReport(risultati, report, periodo, corso);
      stato.textContent = `Report aggiornato · ${periodo}.`;
      abilita(true);
    } catch (error) {
      if (richiesta.signal.aborted) return;
      report = null;
      if (error.status === 401 || error.status === 403) onAuthError(error);
      else stato.textContent = error.message || 'Impossibile calcolare il report. Riprova.';
    } finally {
      if (controller === richiesta) { controller = null; aggiorna.disabled = false; }
    }
  }

  preset.addEventListener('change', () => { applicaPreset(); if (preset.value !== 'libero') carica(); else dal.focus(); });
  for (const campo of [dal, al]) campo.addEventListener('change', () => { preset.value = 'libero'; });
  form.addEventListener('submit', (e) => { e.preventDefault(); carica(); });

  const nomeFile = (est) => `report-bussola_${dal.value || 'inizio'}_${al.value || iso(new Date())}.${est}`;
  bottoni[0]?.addEventListener('click', () => {
    if (!report) return;
    if (!stampaReport(contenutoStampa(report, periodo), periodo)) stato.textContent = 'Il browser ha bloccato la finestra di stampa: consenti le finestre pop-up per questo sito e riprova.';
    else stato.textContent = 'Nella finestra di stampa scegli «Salva come PDF».';
  });
  bottoni[1]?.addEventListener('click', async () => {
    if (!report) return;
    try {
      const { downloadWorkbook } = await import('./gestione-excel.mjs?v=20261115-riordino');
      const fogli = [{ name: 'Indice', title: `Report Bussola · ${periodo}`, columns: [{ header: 'Foglio', width: 34 }, { header: 'Contenuto', width: 70 }],
        rows: tabelleReport(report).map((t) => ({ cells: [t.nome, t.colonne.join(' · ')] })) }];
      for (const t of tabelleReport(report)) {
        fogli.push({ name: t.nome, title: `${t.nome} · ${periodo}`,
          columns: t.colonne.map((c, i) => ({ header: c, width: i === 0 ? 30 : Math.max(14, Math.min(44, c.length + 4)), type: t.date && i === 0 ? 'date' : (typeof t.righe[0]?.[i] === 'number' ? 'number' : 'text') })),
          rows: t.righe.map((cells) => ({ cells })) });
      }
      downloadWorkbook(fogli, nomeFile('xlsx'));
      stato.textContent = `Scaricato il file Excel: ${nomeFile('xlsx')}.`;
    } catch (error) {
      stato.textContent = `Il file Excel non è stato creato: ${error.message}`;
    }
  });
  bottoni[2]?.addEventListener('click', () => {
    if (!report) return;
    scaricaBlob(new Blob([csvReport(report, periodo)], { type: 'text/csv;charset=utf-8' }), nomeFile('csv'));
    stato.textContent = `Scaricato il file CSV: ${nomeFile('csv')}.`;
  });

  return {
    apri() { if (!report) carica(); },
    pulisci() { controller?.abort(); controller = null; report = null; risultati.replaceChildren(); abilita(false); stato.textContent = ''; },
  };
}

import { OPEN_DAY, OPEN_DAY_LUOGO, OPEN_DAY_LOCANDINA, prossimiOpenDay } from './orientamento-informazioni.mjs';

// «Il prossimo passo»: alla fine di ogni percorso la scuola resta raggiungibile.
// I recapiti arrivano soltanto da data/contatti.json; nulla del lavoro viene inviato.
const NAMES = {
  afm: 'Liceo tecnologico per l’amministrazione, la finanza e il marketing', sia: 'Sistemi informativi aziendali · articolazione AFM',
  turismo: 'Liceo tecnologico per il turismo e i beni culturali e ambientali', ssas: 'Liceo professionale per i servizi per la sanità e l’assistenza sociale',
  cat: 'Liceo tecnologico per le costruzioni, l’ambiente e il territorio',
};
const VIDEO_LABELS = { afm: 'AFM', sia: 'SIA', turismo: 'Turismo', ssas: 'SSAS', cat: 'CAT 4+2' };
export const COURSE_VIDEO_NOTICE = 'Alla fine del percorso potrai guardare il video di questo indirizzo e quelli degli altri corsi.';
let contactsPromise;

export function loadContacts() {
  contactsPromise ??= fetch('data/contatti.json', { cache: 'no-cache' })
    .then(response => { if (!response.ok) throw new Error('Contatti non disponibili.'); return response.json(); })
    .catch(error => { contactsPromise = null; throw error; });
  return contactsPromise;
}

export function phoneLabel(phone = '') {
  const digits = String(phone).replace(/\D/g, '');
  return digits.startsWith('070') ? `070 ${digits.slice(3)}` : digits;
}

export function mailHref(contacts, course) {
  const subject = NAMES[course] ? `Orientamento ${NAMES[course]}` : 'Orientamento';
  return `mailto:${contacts.orientationEmail}?subject=${encodeURIComponent(subject)}`;
}

function node(tag, text, className) {
  const item = document.createElement(tag);
  if (text) item.textContent = text;
  if (className) item.className = className;
  return item;
}
function anchor(text, href, className) { const a = node('a', text, className); a.href = href; return a; }

export { OPEN_DAY, OPEN_DAY_LUOGO };

export function openDayCard() {
  const card = node('aside', null, 'bussola-open-day');
  card.setAttribute('aria-label', 'Open Day a Decimomannu');
  const date = prossimiOpenDay();
  card.innerHTML = `
    <div class="open-day-heading">
      <p>Open Day · Decimomannu</p>
      <h2>Vieni a conoscere la nostra scuola</h2>
    </div>
    ${date.length ? `<div class="open-day-schedule">
      <h3>Date previste</h3>
      <ul>
${date.map(g => `<li>
          <span>${g.giorno}</span>
          <time datetime="${g.data}">${g.testo}</time>
          <span>${g.orario}</span>
        </li>`).join('\n        ')}
      </ul>
    </div>` : ""}
    <p class="open-day-place">${OPEN_DAY_LUOGO}</p>
    <p><a href="visite.html#open-day">Date, locandina e visite alla sede</a></p>
    ${date.length === OPEN_DAY.length ? `<p><a href="${OPEN_DAY_LOCANDINA}">Apri la locandina</a></p>` : ""}`;
  return card;
}

function courseVideoLink(course, featured = false) {
  const link = anchor(null, `indirizzi.html#video-${course}`, `course-video-link${featured ? ' featured' : ''}`);
  const cover = node('img');
  cover.src = `presentazione-orientamento/assets/video/${course}-copertina.jpg`;
  cover.alt = '';
  cover.width = 1280;
  cover.height = 720;
  cover.decoding = 'async';
  if (!featured) cover.loading = 'lazy';
  const label = VIDEO_LABELS[course];
  const caption = node('span', null, 'course-video-caption');
  if (featured) caption.append(node('strong', course === 'cat' ? `${NAMES.cat} · Video del progetto 4+2` : NAMES[course]));
  const action = node('span', null, 'course-video-action');
  const play = node('span', '▶');
  play.setAttribute('aria-hidden', 'true');
  action.append(play, featured ? 'Guarda il video' : `Video ${label}`);
  caption.append(action);
  link.append(cover, caption);
  return link;
}

export function courseVideos(course) {
  const section = node('section', null, 'bussola-course-videos');
  const title = node('h2', 'Scopri l’indirizzo');
  title.id = `courseVideos-${course}`;
  section.setAttribute('aria-labelledby', title.id);
  const others = node('ul', null, 'other-course-videos');
  for (const other of Object.keys(VIDEO_LABELS)) {
    if (other === course) continue;
    const item = node('li');
    item.append(courseVideoLink(other));
    others.append(item);
  }
  section.append(title, courseVideoLink(course, true), node('h3', 'Scopri gli altri video'), others);
  return section;
}

// Il ponte verso casa: l’iscrizione la presentano i genitori, quindi il link va a loro.
// Condivide solo l’indirizzo della pagina Iscrizioni: nessun dato del percorso.
const ENROL_ANCHORS = new Set(['afm', 'sia', 'turismo', 'ssas', 'cat']);
export function enrolUrl(course) {
  const page = new URL('iscrizioni.html', location.href);
  if (ENROL_ANCHORS.has(course)) page.hash = course;
  return page.href;
}

export function familyBridge(course) {
  const box = node('div', null, 'next-step-family');
  const url = enrolUrl(course);
  const text = node('p');
  text.append(node('strong', 'Ti è piaciuto? Fallo sapere a casa. '),
    'L’iscrizione alla prima la presentano i genitori, online su Unica. Manda loro il link con i passaggi.');
  const share = node('button', 'Manda il link ai genitori', 'next-step-action primary-action');
  share.type = 'button';
  const status = node('span', null, 'next-step-family-status');
  status.setAttribute('role', 'status');
  share.addEventListener('click', async () => {
    const data = { title: 'Iscrizioni · IIS Meucci–Mattei, Decimomannu', text: 'Ecco come ci si iscrive alla prima al Meucci–Mattei di Decimomannu:', url };
    try {
      if (navigator.share) { await navigator.share(data); status.textContent = ''; return; }
      await navigator.clipboard.writeText(url);
      status.textContent = 'Link copiato: incollalo in un messaggio ai tuoi genitori.';
    } catch (error) {
      if (error?.name === 'AbortError') return;
      status.textContent = `Copia questo link: ${url}`;
    }
  });
  const read = anchor('Come ci si iscrive', `iscrizioni.html${ENROL_ANCHORS.has(course) ? `#${course}` : ''}`, 'next-step-action');
  const actions = node('div', null, 'next-step-actions');
  actions.append(share, read);
  box.append(text, actions, status);
  return box;
}

const MSG_ICON = '<svg class="of-msg-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2C6.4 2 2 6.1 2 11.6c0 2.9 1.2 5.4 3.2 7.1V22l3-1.6c1.2.3 2.5.5 3.8.5 5.6 0 10-4.1 10-9.4S17.6 2 12 2zm1 12.6-2.6-2.7-5 2.7 5.5-5.8 2.6 2.7 4.9-2.7-5.4 5.8z"/></svg>';
// Pulsante blu verso la chat Messenger della Pagina Facebook della scuola (da data/contatti.json).
const IG_ICON = '<svg class="of-msg-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM12 2c-2.7 0-3 0-4.1.1C4.5 2.2 2.2 4.5 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.1 3.4 2.4 5.7 5.8 5.8C9 22 9.3 22 12 22s3 0 4.1-.1c3.4-.1 5.7-2.4 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c-.1-3.4-2.4-5.7-5.8-5.8C15 2 14.7 2 12 2zm0 1.8c2.7 0 3 0 4 .1 2.5.1 3.9 1.5 4 4 .1 1 .1 1.3.1 4s0 3-.1 4c-.1 2.5-1.5 3.9-4 4-1 .1-1.3.1-4 .1s-3 0-4-.1c-2.5-.1-3.9-1.5-4-4-.1-1-.1-1.3-.1-4s0-3 .1-4c.1-2.5 1.5-3.9 4-4 1-.1 1.3-.1 4-.1z"/></svg>';
// Per i ragazzi: chat diretta Instagram della scuola (da data/contatti.json).
export function instagramButton(contacts, label = 'Scrivici su Instagram') {
  if (!contacts?.instagramDirect) return null;
  const link = anchor(null, contacts.instagramDirect, 'of-messenger of-instagram');
  link.target = '_blank';
  link.rel = 'noopener';
  link.innerHTML = IG_ICON;
  link.append(node('span', label));
  return link;
}
export function messengerButton(contacts, label = 'Scrivici su Messenger') {
  if (!contacts?.messenger) return null;
  const link = anchor(null, contacts.messenger, 'of-messenger');
  link.target = '_blank';
  link.rel = 'noopener';
  link.innerHTML = MSG_ICON;
  link.append(node('span', label));
  return link;
}

function fill(section, contacts, course, compact) {
  const mail = anchor('Scrivi all’orientamento', mailHref(contacts, course), 'next-step-action');
  const phone = anchor(`Chiama ${phoneLabel(contacts.phone)}`, `tel:+39${String(contacts.phone).replace(/\D/g, '')}`, 'next-step-action');
  if (compact) {
    const text = node('p');
    text.append(node('strong', 'Il prossimo passo: vieni a conoscerci. '), 'Scrivi a ',
      anchor(contacts.orientationEmail, mailHref(contacts, course)), ' o chiama ',
      anchor(phoneLabel(contacts.phone), phone.href), '.');
    const msg = messengerButton(contacts, 'Hai una domanda? Scrivici su Messenger');
    const ig = instagramButton(contacts);
    if (msg || ig) { const row = node('p', null, 'next-step-messenger'); row.append(...[msg, ig].filter(Boolean)); section.replaceChildren(text, row, familyBridge(course)); }
    else section.replaceChildren(text, familyBridge(course));
    return;
  }
  const title = node('h2', 'Vieni a conoscerci di persona');
  const courseName = NAMES[course];
  const intro = node('p', `${courseName ? `Hai provato alcune attività di ${courseName}. ` : ''}A scuola puoi vedere i laboratori, parlare con studenti e docenti e fare tutte le domande che vuoi, anche insieme alla tua famiglia.`);
  const actions = node('div', null, 'next-step-actions');
  const card = anchor('Salva i contatti', 'documenti/contatti-mattei.vcf', 'next-step-action'); card.download = 'contatti-mattei.vcf';
  actions.append(...[anchor("Visite e Open Day", "visite.html", "next-step-action primary-action"), messengerButton(contacts), instagramButton(contacts), mail, phone, card].filter(Boolean));
  const address = node('address');
  const nb = text => text.replace(/ /g, '\u00a0');
  address.append(node('span', `${contacts.name} · ${contacts.address}`), node('span', `${contacts.orientationEmail} · ${nb(`Tel. ${phoneLabel(contacts.phone)}`)}`));
  const note = node('p', 'Scrivere o chiamare non invia alla scuola i tuoi lavori: decidi tu che cosa raccontare.', 'next-step-note');
  section.replaceChildren(node('p', 'Il prossimo passo', 'next-step-kicker'), title, intro, actions, familyBridge(course), address, note);
  title.id = `nextStepTitle-${course || 'bussola'}`;
  section.setAttribute('aria-labelledby', title.id);
}

// Restituisce subito la sezione e la completa quando i recapiti sono disponibili.
export function nextStep(course, { compact = false } = {}) {
  const section = node(compact ? 'div' : 'section', null, `bussola-next-step${compact ? ' compact' : ''}`);
  section.hidden = true;
  loadContacts().then(contacts => { fill(section, contacts, course, compact); section.hidden = false; }).catch(() => {});
  return section;
}

// Per le pagine costruite con modelli di testo: <div data-next-step="afm"></div>.
export function mountNextStep(root) {
  root?.querySelectorAll('[data-course-videos]').forEach(slot => {
    slot.replaceWith(courseVideos(slot.dataset.courseVideos), openDayCard());
  });
  root?.querySelectorAll('[data-next-step]').forEach(slot => slot.replaceWith(nextStep(slot.dataset.nextStep)));
}

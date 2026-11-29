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

function fill(section, contacts, course, compact) {
  const mail = anchor('Scrivi all’orientamento', mailHref(contacts, course), 'next-step-action');
  const phone = anchor(`Chiama ${phoneLabel(contacts.phone)}`, `tel:+39${String(contacts.phone).replace(/\D/g, '')}`, 'next-step-action');
  if (compact) {
    const text = node('p');
    text.append(node('strong', 'Il prossimo passo: vieni a conoscerci. '), 'Scrivi a ',
      anchor(contacts.orientationEmail, mailHref(contacts, course)), ' o chiama ',
      anchor(phoneLabel(contacts.phone), phone.href), '.');
    section.replaceChildren(text);
    return;
  }
  const title = node('h2', 'Vieni a conoscerci di persona');
  const courseName = NAMES[course];
  const intro = node('p', `${courseName ? `Hai provato alcune attività di ${courseName}. ` : ''}A scuola puoi vedere i laboratori, parlare con studenti e docenti e fare tutte le domande che vuoi, anche insieme alla tua famiglia.`);
  const actions = node('div', null, 'next-step-actions');
  const enrol = anchor('Come ci si iscrive', 'iscrizioni.html', 'next-step-action');
  const card = anchor('Salva i contatti', 'documenti/contatti-mattei.vcf', 'next-step-action'); card.download = 'contatti-mattei.vcf';
  actions.append(anchor("Visite e Open Day", "visite.html", "next-step-action primary-action"), mail, phone, enrol, card);
  const address = node('address');
  const nb = text => text.replace(/ /g, '\u00a0');
  address.append(node('span', `${contacts.name} · ${contacts.address}`), node('span', `${contacts.orientationEmail} · ${nb(`Tel. ${phoneLabel(contacts.phone)}`)}`));
  const note = node('p', 'Scrivere o chiamare non invia alla scuola i tuoi lavori: decidi tu che cosa raccontare.', 'next-step-note');
  section.replaceChildren(node('p', 'Il prossimo passo', 'next-step-kicker'), title, intro, actions, address, note);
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

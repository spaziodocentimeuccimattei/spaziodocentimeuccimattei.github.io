// Questo invio è indipendente dai salvataggi del percorso e dall’attestato.
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1cGx6Z2NuaGVkZG1xcWRlcGhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAxMTYyMjksImV4cCI6MjA3NTY5MjIyOX0.tOLIkgi5yTt61_0rMlXUqxnbil4DLD7kBaqZBVAv1CI';
const LIVE_URL = 'https://ruplzgcnheddmqqdephp.supabase.co/rest/v1/bussola_feedback_attivita';
const SCALA = ['Per niente', 'Poco', 'Abbastanza', 'Molto'];
const MIGLIORIE = [
  ['istruzioni', 'Istruzioni più chiare'],
  ['tempo', 'Più tempo'],
  ['provare', 'Più spazio per provare in prima persona'],
  ['aiuto', 'Più aiuto quando mi blocco'],
  ['va_bene', 'Per me va bene così'],
];

async function inviaParere(parere) {
  const locale = ['localhost', '127.0.0.1'].includes(location.hostname);
  const risposta = await fetch(locale ? '/__test/bussola-feedback' : LIVE_URL, {
    method: 'POST',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    headers: {
      apikey: ANON_KEY,
      Authorization: `Bearer ${ANON_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(parere),
    signal: AbortSignal.timeout(9000),
  });
  if (risposta.ok) return;
  if (risposta.status === 409 && (await risposta.json()).code === '23505') return;
  throw new Error('Invio non riuscito');
}

export function creaFeedback(el, corso, prosegui) {
  const radio = (nome, valore, testo) =>
    el('label', {}, el('input', {type: 'radio', name: nome, value: valore}), testo);
  const domanda = (nome, testo, nonApplicabile) => el('fieldset', {class: 'bt-feedback__domanda'},
    el('legend', {}, testo),
    el('div', {class: 'bt-feedback__scala'}, SCALA.map((opzione, i) => radio(nome, i + 1, opzione))),
    nonApplicabile ? el('div', {class: 'bt-feedback__esenzione'}, radio(nome, 0, nonApplicabile)) : null);

  const presenza = el('fieldset', {class: 'bt-feedback__domanda'},
    el('legend', {}, 'Oggi hai visitato la sede di Decimomannu?'),
    el('div', {class: 'bt-feedback__scala bt-feedback__scala--breve'},
      radio('visita_sede', 'si', 'Sì'), radio('visita_sede', 'no', 'No')));
  const agioProva = domanda('agio', 'Durante la prova, quanto eri a tuo agio?');
  const visita = el('div', {class: 'bt-feedback__visita', hidden: true},
    domanda('docenti', 'Quanto ti è stato facile parlare con i docenti che hai incontrato?', 'Non ho parlato con docenti'),
    domanda('clima', 'Durante la visita, quanto eri a tuo agio a scuola?'),
    domanda('scuola', 'Quanto ti è servita la visita per farti un’idea di una giornata in questa scuola?'));
  presenza.addEventListener('change', () => {
    const inSede = presenza.querySelector('input:checked')?.value === 'si';
    visita.hidden = !inSede;
    agioProva.hidden = inSede;
  });

  const selezione = el('select', {name: 'miglioria'},
    el('option', {value: ''}, 'Scegli, se vuoi'),
    MIGLIORIE.map(([value, testo]) => el('option', {value}, testo)));
  const intenzione = el('fieldset', {class: 'bt-feedback__domanda'},
    el('legend', {}, 'Sarai dei nostri il prossimo anno?'),
    el('div', {class: 'bt-feedback__scala bt-feedback__risposte-finali'},
      radio('intenzione', 'si', 'Penso di sì'),
      radio('intenzione', 'incerto', 'Sto ancora decidendo'),
      radio('intenzione', 'no', 'Penso di no'),
      radio('intenzione', '', 'Preferisco non rispondere')));
  const campi = el('fieldset', {class: 'bt-feedback__dati', 'aria-label': 'Domande sulla prova'},
    presenza,
    domanda('utilita', 'Quanto ti è servita la prova per capire che cosa si fa in questo indirizzo?'),
    agioProva, visita,
    el('details', {}, el('summary', {}, 'Vuoi suggerire un cambiamento?'),
      el('label', {class: 'bt-feedback__miglioria'}, 'Che cosa miglioreresti nella prova?', selezione)),
    domanda('orientamento', 'Quanto ti ha aiutato l’orientamento di oggi a capire dove vorresti iscriverti?'),
    intenzione);
  const stato = el('p', {class: 'bt-feedback__stato', role: 'status'});
  const invia = el('button', {class: 'bt-pulsante', type: 'submit'}, 'Invia il parere');
  const continua = el('button', {class: 'bt-link', type: 'button', id: 'finaleAvanti'}, 'Continua senza rispondere');
  continua.addEventListener('click', prosegui);
  const azioni = el('div', {class: 'bt-feedback__azioni'}, invia, continua);
  const nota = el('p', {class: 'bt-feedback__nota'}, 'Puoi saltare le domande. Il parere è anonimo e resta separato dal tuo lavoro.');
  const modulo = el('form', {class: 'bt-feedback__modulo', autocomplete: 'off'}, nota, campi, stato, azioni);

  let id;
  modulo.addEventListener('submit', async evento => {
    evento.preventDefault();
    if (invia.disabled) return;
    const dati = new FormData(modulo);
    const presenzaScelta = dati.get('visita_sede');
    const inSede = presenzaScelta === 'si';
    const voto = nome => dati.has(nome) ? Number(dati.get(nome)) : null;
    const risposte = {
      utilita: voto('utilita'),
      agio: inSede ? null : voto('agio'),
      docenti: inSede ? voto('docenti') : null,
      clima: inSede ? voto('clima') : null,
      scuola: inSede ? voto('scuola') : null,
      miglioria: dati.get('miglioria') || null,
      orientamento: voto('orientamento'),
      intenzione: dati.get('intenzione') || null,
    };
    if (Object.values(risposte).every(risposta => risposta === null)) {
      stato.textContent = 'Scegli almeno una risposta oppure continua.';
      return;
    }

    campi.disabled = invia.disabled = continua.disabled = true;
    stato.textContent = 'Invio in corso…';
    try {
      id ??= crypto.randomUUID();
      await inviaParere({id, attivita: corso, visita_sede: presenzaScelta ? inSede : null, ...risposte});
      campi.remove();
      nota.remove();
      invia.remove();
      stato.textContent = 'Grazie per il tuo parere. Ti aspettiamo! 🙂';
      continua.textContent = 'Continua';
      continua.className = 'bt-pulsante';
      continua.disabled = false;
      continua.focus();
    } catch {
      stato.textContent = 'Il parere non è partito. Puoi riprovare o continuare.';
      campi.disabled = invia.disabled = continua.disabled = false;
    }
  });
  return modulo;
}

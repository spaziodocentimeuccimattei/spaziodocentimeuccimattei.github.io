const galleria = document.querySelector('[data-photo-gallery]');
const foto = Array.from(galleria.querySelectorAll('[data-photo]'));
const comandi = galleria.querySelector('[data-photo-controls]');
const riproduzione = galleria.querySelector('[data-photo-toggle]');
const stato = galleria.querySelector('[data-photo-status]');
const movimentoRidotto = window.matchMedia('(prefers-reduced-motion: reduce)');
let indice = 0;
let timer;
let inRiproduzione = !movimentoRidotto.matches;
let puntatoreSopra = false;

function mostraFoto(nuovoIndice, annuncia = false) {
  foto[indice].hidden = true;
  indice = (nuovoIndice + foto.length) % foto.length;
  foto[indice].hidden = false;
  foto[(indice + 1) % foto.length].querySelector('img').loading = 'eager';
  if (annuncia) stato.textContent = foto[indice].querySelector('figcaption').textContent.trim();
}

function programmaRotazione() {
  window.clearTimeout(timer);
  if (!inRiproduzione || puntatoreSopra || document.hidden) return;

  timer = window.setTimeout(() => {
    mostraFoto(indice + 1);
    programmaRotazione();
  }, 5000);
}

function impostaRiproduzione(attiva) {
  inRiproduzione = attiva;
  riproduzione.textContent = attiva ? 'Pausa' : 'Riprendi';
  programmaRotazione();
}

for (const [selettore, direzione] of [['[data-photo-prev]', -1], ['[data-photo-next]', 1]]) {
  galleria.querySelector(selettore).addEventListener('click', () => {
    impostaRiproduzione(false);
    mostraFoto(indice + direzione, true);
  });
}

galleria.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'mouse') return;
  puntatoreSopra = true;
  programmaRotazione();
});
galleria.addEventListener('pointerleave', () => {
  puntatoreSopra = false;
  programmaRotazione();
});
galleria.addEventListener('focusin', event => {
  if (event.target.matches(':focus-visible')) impostaRiproduzione(false);
});
riproduzione.addEventListener('click', () => impostaRiproduzione(!inRiproduzione));
document.addEventListener('visibilitychange', programmaRotazione);
movimentoRidotto.addEventListener('change', event => {
  if (event.matches) impostaRiproduzione(false);
});

comandi.hidden = false;
mostraFoto(0);
impostaRiproduzione(inRiproduzione);

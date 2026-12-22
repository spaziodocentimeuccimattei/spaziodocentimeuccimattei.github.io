// Interruttori della seconda uscita della Bussola (riordino novembre 2026).
// EMAIL_ATTIVA resta spento finché non ci sono: l'informativa privacy approvata dalla Dirigente (INFORMATIVA_URL),
// la tabella e l'azione del server (supabase/sql/bussola-richieste-attestato.sql e funzione bussola-esperienze).
// CODICE_BREVE_ATTIVO resta spento finché la funzione e la tabella dei codici brevi non sono attive sul server.
// Spenti, non compare nulla di ciò che dipende da loro e non parte alcuna richiesta.
// Solo in prova locale (127.0.0.1 con ?prova=…&email=1) il campo email si vede, per le anteprime.
const provaEmail = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).has('prova') && new URLSearchParams(location.search).has('email');
export const EMAIL_ATTIVA = false || provaEmail;
// Collaudo sul server vero (dicembre 2026): con ?provacodice nell'indirizzo il codice breve si accende solo per chi apre quel link.
// Il codice di 6 caratteri resta valido anche dopo; per tutti si accende portando il valore qui sotto a true.
const provaCodice = new URLSearchParams(location.search).has('provacodice');
export const CODICE_BREVE_ATTIVO = false || provaCodice;
// Pagina dell'informativa (vuota finché non è approvata) e sua versione, registrata con ogni consenso.
export const INFORMATIVA_URL = 'privacy-bussola.html';
export const INFORMATIVA_VERSIONE = 'v1-2026-11-18';

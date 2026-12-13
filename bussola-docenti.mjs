import {COURSES} from './bussola-monitor-core.mjs?v=20261115-riordino';
import {csvCell} from './bussola-records-core.mjs?v=20261115-riordino';
import qrcode from './assets/vendor/qrcode-generator-2.0.4.mjs';
const $=id=>document.getElementById(id),el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(label,fn,cls='secondary')=>{const b=el('button',label,cls);b.type='button';b.addEventListener('click',fn);return b;};
const test=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('prova');
const API=test?'/__test/bussola-gestione':'https://ruplzgcnheddmqqdephp.supabase.co/functions/v1/bussola-gestione';
const KEY='bussola-docente-session',FS_KEY='mattei-gestione-session',COMMISSION_KEY='mattei-orientamento-session';
let token=sessionStorage.getItem(KEY)||sessionStorage.getItem(FS_KEY)||sessionStorage.getItem(COMMISSION_KEY)||'',session=null,authVersion=0;
let course=new URLSearchParams(location.search).get('corso')?.toLowerCase()||'ssas';if(!COURSES[course])course='ssas';
let focusBeforeDialog=null,expiryTimer,emailRows=[];
const when=value=>value?new Date(value).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'}):'—';
function status(value,error=false){$('teacherStatus').textContent=value;$('teacherStatus').dataset.error=String(error);}
function dropSession(){
 const old=token;authVersion++;clearTimeout(expiryTimer);token='';session=null;emailRows=[];
 sessionStorage.removeItem(KEY);if(sessionStorage.getItem(FS_KEY)===old)sessionStorage.removeItem(FS_KEY);
 if(sessionStorage.getItem(COMMISSION_KEY)===old)sessionStorage.removeItem(COMMISSION_KEY);
 for(const d of document.querySelectorAll('dialog[open]'))d.close();
 for(const id of ['codeContent','staffList','feedbackList','emailList'])$(id).replaceChildren();
 for(const f of document.querySelectorAll('form'))f.reset();
 $('teacherName').textContent='';
 for(const id of ['monitorSchool','monitorClass','monitorCourse'])$(id).replaceChildren();
 $('includeTests').checked=false;
 for(const id of ['teacherGuide','staffAccessBox','emailBox'])$(id).open=false;
 $('downloadEmails').disabled=true;
 $('teacherWorkspace').hidden=true;$('teacherLogout').hidden=true;$('teacherLogin').hidden=false;
}
async function api(action,payload={}){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),20000);
 try{
  const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json',...(token?{'x-orientamento-session':token}:{})},body:JSON.stringify({action,corso:course,...payload}),signal:ctrl.signal});
  const d=await r.json();if(!r.ok){if(r.status===401&&action!=='monitor_login'){dropSession();status('Sessione scaduta. Accedi di nuovo.',true);}throw Object.assign(new Error(d.error||'Operazione non riuscita.'),{status:r.status});}return d;
 }catch(e){
  if(e.name==='AbortError')throw new Error('La connessione è lenta. Riprova tra poco.');
  if(e instanceof TypeError)throw new Error('Connessione non disponibile. Controlla la rete e riprova.');
  throw e;
 }finally{clearTimeout(timer);}
}
function options(select,items,value){select.replaceChildren(...items.map(([v,label])=>{const o=el('option',label);o.value=v;return o;}));if(items.some(([v])=>v===value))select.value=value;}
function schoolKey(c){return c.scuola+' · '+c.comune;}
function fillFilters(chosen=$('monitorClass').value){
 const school=$('monitorSchool').value;
 options($('monitorSchool'),[['','Tutte le scuole'],...[...new Set(session.classi.map(schoolKey))].map(x=>[x,x])],school);
 const classes=session.classi.filter(c=>(!$('monitorSchool').value||schoolKey(c)===$('monitorSchool').value)&&($('includeTests').checked||!c.prova));
 options($('monitorClass'),[['','Scegli una classe'],...classes.map(c=>[c.id,`${c.classe} · ${c.anno} · ${c.scuola}${c.prova?' · prova docente':''}`])],chosen);
 $('showClassCode').disabled=!classes.some(c=>c.id===$('monitorClass').value);$('newMonitorClass').disabled=course==='bussola';
}
async function startSession(){
 const version=authVersion,r=await api('monitor_session');if(version!==authVersion)return;
 updateSession(r);
 $('teacherWorkspace').hidden=false;$('teacherLogout').hidden=false;$('teacherLogin').hidden=true;
 if(session.admin)sessionStorage.setItem(FS_KEY,token);
 status('');
}
function updateSession(next){
 session=next;armExpiry();
 if(course!=='bussola'&&!session.corsi.includes(course))course=session.corsi[0]||'bussola';
 options($('monitorCourse'),[...session.corsi.map(c=>[c,COURSES[c]]),['bussola',COURSES.bussola]],course);
 $('teacherName').textContent=session.nome;
 for(const id of ['staffAccessBox','emailBox','adminLinks'])$(id).hidden=!session.admin;
 for(const id of ['openMonitorClass','commissionHelp'])$(id).hidden=!session.commissione;
 fillFilters();
}
function armExpiry(){clearTimeout(expiryTimer);const ms=Date.parse(session?.expires_at)-Date.now();if(Number.isFinite(ms))expiryTimer=setTimeout(()=>{dropSession();status('Sessione scaduta. Accedi di nuovo.',true);},Math.max(0,ms));}
async function verifyAccess(){
 const identity=authVersion;
 try{
   const next=await api('monitor_session');if(identity!==authVersion)return;
   const fingerprint=s=>JSON.stringify([s.admin,s.commissione,s.corsi,s.classi.map(c=>c.id).sort()]);
   if(fingerprint(next)!==fingerprint(session)){
     for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
     $('codeContent').replaceChildren();
   }
   updateSession(next);
 }catch(e){if(identity===authVersion)status(e.message,true);}
}
function showDialog(id){focusBeforeDialog=document.activeElement;$(id).showModal();}
function codeFor(c){const u=new URL('bussola.html',location.href);u.search='';if(course!=='bussola')u.searchParams.set('corso',course);if(test)u.searchParams.set('prova','classe-locale');u.hash=new URLSearchParams({classe:c.codice_breve}).toString();return u.href;}
function showCode(c){const content=$('codeContent');content.replaceChildren(el('p',`${c.scuola} · ${c.classe}${c.prova?' · prova docente':''}`),el('p',c.codice_breve||'Codice non disponibile','class-code'));
 if(c.codice_breve){const q=qrcode(0,'M');q.addData(codeFor(c));q.make();const qr=el('div');qr.innerHTML=q.createSvgTag(5,20,'Apri la Bussola con il codice di questa classe','QR della classe');const a=el('a','Apri la Bussola con questa classe');a.href=codeFor(c);a.target='_blank';a.rel='noopener';content.append(qr,el('p','Condividi il QR per aprire la prova di orientamento con il codice già impostato.'),a,button('Copia il collegamento',async()=>{try{await navigator.clipboard.writeText(codeFor(c));status('Collegamento copiato.');}catch{status('Apri il collegamento e copialo dalla barra degli indirizzi.');}}));}showDialog('codeDialog');}
async function loadStaff(){const identity=authVersion;const r=await api('monitor_staff');if(identity!==authVersion)return;$('staffList').replaceChildren();for(const d of r.docenti){const line=el('div',null,'staff-row'),copy=el('div');copy.append(el('strong',d.nome),el('p',`${d.accesso} · ${d.corsi.map(c=>COURSES[c]).join(', ')} · ${d.classi.length} classi · ${d.attivo?'attivo':'disattivato'}`,'muted'));line.append(copy,button('Modifica',()=>editStaff(d)));$('staffList').append(line);}}
function editStaff(d=null){const f=$('staffForm');f.reset();for(const key of ['id','updated_at','nome','accesso'])f.elements[key].value=d?.[key]||'';f.elements.attivo.checked=d?.attivo!==false;f.elements.password.required=!d;f.elements.password.value='';$('staffPasswordHelp').textContent=d?'Lascia vuota la password per conservarla. Una nuova password chiude gli accessi precedenti.':'Comunica nome di accesso e password personalmente al collega.';
 $('staffCourses').replaceChildren(el('legend','Indirizzi assegnati'));for(const [c,label] of Object.entries(COURSES)){if(c==='bussola')continue;const l=el('label',null,'check'),check=el('input');check.type='checkbox';check.name='corsi';check.value=c;check.checked=d?.corsi.includes(c)||false;l.append(check,document.createTextNode(label));$('staffCourses').append(l);}options(f.elements.classi,session.classi.map(c=>[c.id,`${c.scuola} · ${c.classe}${c.prova?' · prova':''}`]));for(const o of f.elements.classi.options)o.selected=d?.classi.includes(o.value)||false;$('staffEditorStatus').textContent='';showDialog('staffEditor');}
$('teacherLoginForm').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget,b=f.querySelector('button');b.disabled=true;status('Verifica dell’accesso…');try{const r=await api('monitor_login',{accesso:f.elements.accesso.value,password:f.elements.password.value});token=r.token;sessionStorage.setItem(KEY,token);f.reset();await startSession();}catch(e){dropSession();status(e.message,true);}finally{b.disabled=false;}});
$('teacherLogout').addEventListener('click',async()=>{
 const closingToken=token;dropSession();status('Accesso chiuso.');$('teacherLoginForm').elements.password.focus();
 if(!closingToken)return;
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),20000);
 try{await fetch(API,{method:'POST',headers:{'Content-Type':'application/json','x-orientamento-session':closingToken},body:JSON.stringify({action:'monitor_logout',corso:course}),signal:ctrl.signal,keepalive:true});}catch{}finally{clearTimeout(timer);}
});
$('monitorCourse').addEventListener('change',()=>{course=$('monitorCourse').value;fillFilters();});
$('monitorSchool').addEventListener('change',()=>fillFilters(''));
for(const id of ['monitorClass','includeTests'])$(id).addEventListener('change',()=>fillFilters());
for(const b of document.querySelectorAll('[data-close]'))b.addEventListener('click',()=>$(b.dataset.close).close());
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('close',()=>{
 if(dialog.id==='staffEditor')$('staffForm').elements.password.value='';
 focusBeforeDialog?.focus({preventScroll:true});
});
$('showClassCode').addEventListener('click',()=>{const c=session.classi.find(c=>c.id===$('monitorClass').value);if(c)showCode(c);});
$('newMonitorClass').addEventListener('click',()=>{$('monitorClassForm').reset();$('classEditorStatus').textContent='';showDialog('classEditor');});
$('openMonitorClass').addEventListener('click',()=>{$('openClassForm').reset();$('openClassStatus').textContent='';showDialog('openClassDialog');});
for(const [formId,dialogId,statusId] of [['openClassForm','openClassDialog','openClassStatus'],['monitorClassForm','classEditor','classEditorStatus']]){
 $(formId).addEventListener('submit',async event=>{
   event.preventDefault();
   const form=event.currentTarget,submit=form.querySelector('button[type=submit]'),identity=authVersion;
   const creating=formId==='monitorClassForm';
   const payload=Object.fromEntries(new FormData(form));
   if(creating)payload.prova=form.elements.prova.checked;
   submit.disabled=true;
   try{
     const {classe}=await api(creating?'monitor_create_class':'monitor_open_class',payload);
     if(identity!==authVersion)return;
     $(dialogId).close();
     if(!session.classi.some(item=>item.id===classe.id))session.classi.push(classe);
     if(classe.prova)$('includeTests').checked=true;
     $('monitorSchool').value='';
     fillFilters(classe.id);
     if(creating)showCode(classe);else status('Classe aperta.');
   }catch(error){if(identity===authVersion)$(statusId).textContent=error.message;}
   finally{submit.disabled=false;}
 });
}
$('staffAccessBox').addEventListener('toggle',()=>{if($('staffAccessBox').open)loadStaff().catch(e=>status(e.message,true));});$('newStaff').addEventListener('click',()=>editStaff());
$('staffForm').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget,b=f.querySelector('[type=submit]');b.disabled=true;try{await api('monitor_save_staff',{id:f.elements.id.value||undefined,updated_at:f.elements.updated_at.value,nome:f.elements.nome.value,accesso:f.elements.accesso.value,password:f.elements.password.value,corsi:[...f.querySelectorAll('[name=corsi]:checked')].map(x=>x.value),classi:[...f.elements.classi.selectedOptions].map(x=>x.value),attivo:f.elements.attivo.checked});$('staffEditor').close();await loadStaff();status('Accesso del collega salvato.');}catch(e){$('staffEditorStatus').textContent=e.message;}finally{b.disabled=false;}});
$('teacherFeedback').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget,b=f.querySelector('button');b.disabled=true;const id=f.dataset.operation||crypto.randomUUID();f.dataset.operation=id;try{await api('monitor_feedback',{id,...Object.fromEntries(new FormData(f))});f.reset();delete f.dataset.operation;$('feedbackStatus').textContent='Segnalazione salvata.';}catch(e){$('feedbackStatus').textContent=e.message;}finally{b.disabled=false;}});
// Richieste dell'attestato via email (solo Funzione Strumentale): elenco, CSV, «Segna come inviato», «Cancella».
async function loadEmails(){const identity=authVersion;const r=await api('monitor_email_list',{corso:'bussola'});if(identity!==authVersion)return;emailRows=r.richieste||[];renderEmails();}
function renderEmails(){const box=$('emailList');box.replaceChildren();$('downloadEmails').disabled=!emailRows.length;if(!emailRows.length){box.append(el('p','Nessuna richiesta.','muted'));return;}
 const t=el('table',null,'email-table'),h=el('tr');for(const x of ['Richiesta','Indirizzo','Nome sull’attestato','Email del genitore','Inviato',''])h.append(el('th',x));t.append(h);
 for(const r of emailRows){const tr=el('tr');tr.append(el('td',when(r.created_at)),el('td',COURSES[r.corso]||r.corso),el('td',r.nome||'—'),el('td',r.email),el('td',r.inviato_at?when(r.inviato_at):'da inviare'));
  const azioni=el('td');if(!r.inviato_at)azioni.append(button('Segna come inviato',()=>emailAction('monitor_email_sent',[r.id])));azioni.append(button('Cancella',()=>{if(confirm('Cancellare questa richiesta e l’email? Non si recupera.'))emailAction('monitor_email_delete',[r.id]);}));tr.append(azioni);t.append(tr);}
 box.append(t);}
async function emailAction(action,ids){try{await api(action,{corso:'bussola',ids});await loadEmails();}catch(e){status(e.message,true);}}
function saveEmailCSV(){const head=['Richiesta','Indirizzo','Nome sull’attestato','Email del genitore','Consenso','Informativa','Inviato'];const rows=emailRows.map(r=>[when(r.created_at),COURSES[r.corso]||r.corso,r.nome,r.email,when(r.consenso_at),r.informativa,r.inviato_at?when(r.inviato_at):'']);const text='\ufeff'+[head,...rows].map(x=>x.map(csvCell).join(';')).join('\r\n'),url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='bussola-richieste-attestato.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
$('readEmails').addEventListener('click',()=>loadEmails().catch(e=>status(e.message,true)));$('downloadEmails').addEventListener('click',saveEmailCSV);
$('readFeedback').addEventListener('click',async()=>{const identity=authVersion;try{const r=await api('monitor_feedback_list');if(identity!==authVersion)return;const box=$('feedbackList');box.replaceChildren();if(!r.segnalazioni.length)box.append(el('p','Nessuna segnalazione.'));for(const n of r.segnalazioni){const a=el('article',null,'note');a.append(el('h3',`${COURSES[n.corso]} · ${n.contesto}`),el('p',n.testo),el('small',when(n.created_at)));box.append(a);}}catch(e){status(e.message,true);}});
setInterval(()=>{if(session&&document.visibilityState==='visible')verifyAccess();},30000);
document.addEventListener('visibilitychange',()=>{if(session&&document.visibilityState==='visible')verifyAccess();});
$('teacherFeedback').addEventListener('input',()=>{delete $('teacherFeedback').dataset.operation;});
try{if(token)await startSession();}catch(e){dropSession();status(e.message,true);}

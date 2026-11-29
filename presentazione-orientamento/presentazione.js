(() => {
  'use strict';
  const D=window.SCUOLA, $=id=>document.getElementById(id);
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const photo=(id,caption=false,cls='')=>{
    const p=D.photos[id];return `<button class="photo-button ${cls}" data-photo="${id}" aria-label="Ingrandisci: ${escape(p.caption)}"><img src="assets/${p.file}" alt="${escape(p.caption)}" decoding="async"><span class="enlarge" aria-hidden="true">⤢</span>${caption?`<span class="photo-caption">${escape(p.caption)}</span>`:''}</button>`;
  };
  const kicker=t=>`<p class="kicker">${t}</p>`;
  const gallery=(id,pages)=>`<div class="gallery-controls"><button data-gallery="${id}" data-direction="-1" aria-label="Foto precedenti">←</button><button data-gallery="${id}" data-direction="1" aria-label="Altre foto">→</button></div>`;
  const galleryPages=(id,pages)=>`<div class="gallery-pages" id="${id}" data-page="0">${pages.map((page,i)=>`<div class="gallery-page ${i===0?'active':''}" style="--gallery-columns:${page.length}">${page.map(item=>`<figure>${photo(item)}<figcaption>${escape(D.photos[item].caption)}</figcaption></figure>`).join('')}</div>`).join('')}</div>`;
  function course(c){
    const visual=c.id==='afm'?`<div class="budget-demo"><p class="demo-label">Un esempio · Valori in euro</p><h3>Un’idea deve fare i conti con le risorse.</h3><div class="budget-row"><span>Entrate</span><strong>1.200</strong></div><div class="budget-row"><span>Costi</span><strong id="cost-value">800</strong></div><div class="budget-result"><span>Risultato</span><strong id="result-value">+400</strong></div><label for="cost-slider">Che cosa cambia se aumentano i costi?<input id="cost-slider" type="range" min="400" max="1400" value="800" step="50"></label></div>`:`${photo(c.photo)}<span class="visual-word">${c.visual}</span><p class="visual-caption">${escape(D.photos[c.photo].caption)}</p>`;
    const v=c.video;
    // In presentazione l'indirizzo lo racconta il video; materie, attività e dopo il diploma restano come approfondimento in Esplora.
    const filmato=`<div class="course-video-layout"><div class="course-video-head"><div class="course-meta"><span class="course-code">${c.code}</span><span class="course-name">${c.name}</span></div><p class="course-video-field">${c.field}</p><button class="course-video-start" data-play-video="video-${c.id}"><b aria-hidden="true">▶</b> Guarda il video<span>${v.durata}</span></button><p class="course-video-hint">${c.id==='cat'?'Il video racconta il progetto 4+2, con attivazione da confermare.':'Dopo il video, tocca a voi.'}</p></div><div class="video-frame course-video"><video id="video-${c.id}" playsinline preload="none" poster="${v.poster}" src="${v.src}" controls data-overlay="play-${c.id}" aria-label="Video dell’indirizzo ${escape(c.code)} · ${v.durataEstesa}"></video><button id="play-${c.id}" class="play-overlay" data-play-video="video-${c.id}" aria-label="Guarda il video dell’indirizzo ${escape(c.code)}"><span class="play-pill"><b aria-hidden="true">▶</b> <span>Guarda il video · ${v.durataEstesa}</span></span></button></div></div>`;
    const playCard=`<div class="play-course">
      <div class="play-course-copy enter">
        <h2>${escape(c.code)}</h2>
        ${`<p>${escape(c.name)}</p>`}
        <ul aria-label="Alcune materie">${c.subjects.slice(0,3).map(subject=>`<li>${escape(subject)}</li>`).join('')}</ul>
      </div>
      <img class="enter" src="${v.poster}" alt="${escape(c.question)}">
    </div>`;
    return `${filmato}${playCard}<details class="course-extra"><summary class="course-extra-open"><span>Approfondisci ${c.code}</span><small>materie, che cosa fai, dopo il diploma</small><b aria-hidden="true">＋</b></summary><div class="course-layout"><div class="course-copy"><div class="course-meta"><span class="course-code">${c.code}</span><span class="course-name">${c.name}</span></div><h2 class="course-question enter">${c.question}</h2><div class="course-subjects enter"><p class="subjects-label">Materie di indirizzo</p><ul>${c.subjects.map(x=>`<li>${x}</li>`).join('')}</ul></div><div class="course-tabs" role="tablist" aria-label="Conosci ${c.code}">${['Che cosa fai','Dopo il diploma'].map((label,i)=>`<button role="tab" id="tab-${c.id}-${i}" data-course-tab="${c.id}" data-tab="${i}" aria-selected="${i===0}" aria-controls="panel-${c.id}" tabindex="${i===0?'0':'-1'}">${label}</button>`).join('')}</div><div class="course-panel" id="panel-${c.id}" role="tabpanel" aria-labelledby="tab-${c.id}-0">${c.panels[0]}</div></div><div class="course-visual enter">${visual}</div></div></details>`;
  }
  const sections=[
    {id:'benvenuti',title:'IIS Meucci - Mattei | Decimomannu',class:'cover centered-cover',note:'Il logo originale è centrale e grande. Avvia con audio riproduce un crescendo musicale stereo di 4,2 secondi: parte piano, cresce rapidamente insieme al logo e termina con una coda dolce. Non è un avvio di computer e non contiene bip o colpi percussivi. La musica entra alla fine; senza audio conserva la sola animazione. Riprova l’apertura permette di regolare le casse. Il browser richiede questo gesto esplicito. Si passa alla domanda con Avanti. La musica è facoltativa e ha due volumi: docente e immagini.',html:`<div class="bottom-rule"><i></i><i></i><i></i><i></i></div><div class="burst" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="cover-centered"><p class="cover-iis">Istituto di Istruzione Superiore</p><img class="cover-logo" src="assets/logo.jpeg" alt="Logo originale IIS Meucci - Mattei | Decimomannu"><h1>IIS Meucci - Mattei <span>| Decimomannu</span></h1><div class="btn-row" id="start-actions"><button class="btn" data-start="audio">Avvia con audio <span aria-hidden="true">▶</span></button><button class="quiet-start" data-start="silent">Senza audio</button></div></div><div class="cover-bottom"><span>Conoscere la scuola</span><span>Orientamento · 2026–2027</span></div>`},
    {id:'imparare',title:'A cosa serve imparare?',class:'question-scene',note:'Lasciare alcuni secondi alla domanda, poi chiedere una o due risposte. Il fondo reale è la sede. Agganciare gli interessi dei ragazzi senza trasformarli in attitudini fisse.',html:`<img class="question-photo" src="assets/scuola.webp" alt="La sede reale di Decimomannu"><div class="question-shade"></div><p class="question-top">IIS Meucci - Mattei | Decimomannu</p><span class="question-mark" aria-hidden="true">?</span><div class="question-copy enter"><h2>A cosa serve<span>imparare?</span></h2></div>`},
    {id:'storia',title:'La storia · Dagli inizi alla scuola di oggi',class:'paper',note:'Un solo video, quello definitivo: «Il Mattei di Decimomannu, dal 1977», 1 minuto e 39 secondi, con sottotitoli. I tre capitoli in basso non sono clip separate: portano il video al punto giusto (origini, indirizzi, la sede oggi).',html:`<div class="history-head"><div>${kicker('Dal 1977 a oggi')}<h2>Come è cambiata la nostra scuola.</h2></div><span class="years">1977—oggi</span></div><div class="history-layout"><div class="history-copy"><strong id="history-year" class="history-year">1977</strong><h3 id="history-title">Le origini</h3><p id="history-copy">Nasce a Decimomannu una sezione staccata del «Pietro Martini». Nel 1982/83 diventa l’istituto autonomo Enrico Mattei: dieci classi, un solo corso per ragionieri.</p><div id="history-course-map" class="history-course-map"><span>All’inizio</span><strong>Ragioneria</strong></div></div><div><div class="video-frame"><video id="history-video" playsinline preload="metadata" poster="assets/storia-poster.jpg" src="assets/storia-mattei.mp4" controls aria-label="La storia della scuola, dal 1977"></video><button id="history-play" class="play-overlay" aria-label="Riproduci la clip"><span class="play-pill"><b aria-hidden="true">▶</b> <span id="play-label">Guarda la storia · 1 minuto e 39 secondi</span></span></button></div></div></div><div class="history-timeline">${D.chapters.map((c,i)=>`<button data-chapter="${i}" class="${i===0?'active':''}" aria-pressed="${i===0}"><b>${c.year}</b>${c.title}</button>`).join('')}</div>`},
    {id:'metodo',title:'Come si impara',class:'navy',note:'Collegare al metodo induttivo della campagna: dall’esperienza alla comprensione e alla rielaborazione. La foto è il laboratorio reale di scienze della presentazione 2025. Citare osservazione, prova, confronto e spiegazione, senza promettere metodologie uniformi in ogni lezione.',html:`${kicker('Il nostro modo di fare scuola')}<h2 class="method-title enter">Le conoscenze prendono forma<br>quando le usi.</h2><div class="method-layout"><div class="method-steps"><div class="method-step enter"><small>01</small><div><strong>Osservi.</strong><p>Parti dalla realtà e fai domande.</p></div></div><div class="method-step enter"><small>02</small><div><strong>Provi.</strong><p>Usi strumenti, progetti, lavori con gli altri.</p></div></div><div class="method-step enter"><small>03</small><div><strong>Capisci.</strong><p>Colleghi ciò che hai fatto a ciò che studi.</p></div></div></div>${photo('scienze',true,'method-image')}</div>`},
    {id:'indirizzi',title:'Quattro indirizzi e l’articolazione SIA',class:'paper',note:'Si riprende l’offerta formativa della slide 5 del PDF. Ordine degli approfondimenti fedele alla base: AFM, SIA, Turismo, CAT, SSAS. I cinque ingressi sono cliccabili; per il racconto lineare basta avanzare. SIA è articolazione AFM dal terzo anno. Il video CAT racconta la proposta 4+2.',html:`<div class="overview-title"><div>${kicker('L’offerta formativa')}<h2>Quattro indirizzi.<br>E l’articolazione SIA.</h2></div><p>Economia, digitale, lingue, progetto e cura delle persone.</p></div><div class="course-strip">${D.courses.map(c=>`<button class="course-door" data-jump="${c.id}" style="--course:${c.color}"><span class="code">${c.code}</span><span class="field">${c.field}</span><span class="door-arrow" aria-hidden="true">↗</span></button>`).join('')}</div><p class="overview-hint">Quale domanda ti piacerebbe imparare ad affrontare?</p>`},
    ...D.courses.map(c=>({id:c.id,title:`${c.code} · ${c.name}`,class:'course-scene',course:c.id,color:c.color,html:course(c),note:`Video definitivo dell’indirizzo, ${c.video.durataEstesa}, ${c.video.sottotitoli?'con sottotitoli impressi':'senza sottotitoli impressi: tenere l’audio acceso'}. Il video non parte da solo: si avvia con «Guarda il video» e si ferma cambiando schermata; la musica di sottofondo si abbassa mentre scorre. Le informazioni che prima si dicevano a voce sono nel video. Materie, «Che cosa fai» e «Dopo il diploma», con le avvertenze sui requisiti, restano nell’approfondimento visibile in Esplora.${c.id==='afm'?' Il video si chiude presentando SIA come scelta dal terzo anno: la schermata successiva lo approfondisce.':''}${c.id==='cat'?' Il CAT quinquennale è presente nella sede. Il video illustra la proposta quadriennale 4+2, con attivazione da confermare.':''}`})),
    {id:'serali',title:'I percorsi serali',class:'navy evening',note:'Nucleo del PDF p.12 conservato come breve informazione per le famiglie. Il portale presenta AFM, CAT e Socio-sanitario. L’orario ufficiale dal 19 ottobre documenta classi AFM e SSA con ingresso 17.30; non equivale ad affermare una classe CAT serale attualmente attiva. Accesso e riconoscimento crediti da definire con la scuola. Il dettaglio conserva i tre periodi e le condizioni generali, senza promettere accesso automatico.',html:`<div>${kicker('Anche per chi riprende gli studi')}<h2>La scuola<br>continua.<br><span class="lime">Anche la sera.</span></h2><p class="lead">Percorsi per adulti, riconoscimento dei crediti e formazione personalizzata.</p><p class="evening-bottom">Vuoi riprendere il tuo percorso? Parliamone con la scuola.</p></div><div class="evening-list"><div class="evening-item"><strong>AFM</strong><span>Liceo tecnologico per l’amministrazione, la finanza e il marketing</span></div><div class="evening-item"><strong>CAT</strong><span>Liceo tecnologico per le costruzioni, l’ambiente e il territorio · Disponibilità serale da verificare</span></div><div class="evening-item"><strong>SSAS</strong><span>Liceo professionale per i servizi per la sanità e l’assistenza sociale</span></div><div class="evening-facts"><span><b>3</b> periodi didattici</span><span>Crediti riconosciuti</span></div><p class="evening-bottom">Ingresso serale alle 17:30 per le classi nell’orario attuale.<br>Attivazione, accesso e percorso: informazioni in sede.</p><button class="text-button" id="evening-details">Come funziona il serale ↗</button></div>`},
    {id:'laboratori',title:'I nostri laboratori',class:'paper',note:'PDF p.13: tutti gli ambienti conservati. Le foto sono estratte dalle immagini originali, non dalle slide rasterizzate. Le frecce interne cambiano gruppo di immagini; quelle della presentazione vanno avanti. Si possono ingrandire le foto. Le immagini sono archivio della presentazione 2025.',html:`<div class="gallery-head"><div>${kicker('Dentro la scuola')}<h2>Strumenti da usare.<br>Idee da mettere alla prova.</h2></div>${gallery('labs')}</div>${galleryPages('labs',[['scienze','topografia','musica']])}<div class="gallery-footer"><p>Scienze · Informatica · Lingue · Topografia e disegno · Musica</p><span class="page-count" data-count="labs">1 / 1</span></div>`},
    {id:'metodologie',title:'Metodologie operative · SSAS',class:'methodology-gallery',note:'Le 12 fotografie di questa sezione sono tra i nuovi materiali forniti dall’utente: digitale e IA, scrittura autobiografica, role playing, sanità e sociale, esplorazione sensoriale, orientamento, manipolazione artistica, animazione, cooperazione, amicizia e partecipazione. Progettazione sociale collega osservazione, obiettivi, attività e verifica: introdurre questo filo con esempi del laboratorio. Non attribuire condizioni cliniche agli studenti: le prove sono attività didattiche e simulazioni. La foto con i fili è riservata alla scheda SSAS, quella dei sorrisi alla vita della scuola, così gli scatti non si ripetono. Conservare il senso della sperimentazione di sé. Il progetto Cross-age non viene presentato come rinnovato per il 2026/27, perché la raccolta PTOF ne registra la mancata riproposizione. Non attribuire alla foto del circle time una seduta clinica.',html:`<div class="gallery-head"><div>${kicker('SSAS · Metodologie operative')}<h2>Conosciamo.<br>Sperimentiamo. Progettiamo.</h2></div>${gallery('mo')}</div>${galleryPages('mo',[['moDigitale','moScrittura','moRolePlaying'],['moSanitaSociale','moSensoriale','moOrientamento'],['moManipolazione','moAnimazione','moSimulazione'],['moCooperazione','moAmicizia','moPartecipazione']])}<div class="gallery-footer"><p>Sanità e sociale · IA · Role playing · Progettazione · Scrittura · Creatività · Relazioni</p><span class="page-count" data-count="mo">1 / 4</span></div>`},
    {id:'fsl',title:'Stage, imprese e servizi',class:'navy',note:'PDF pp.15–16: stage e attività presso imprese ed enti. Conservare PCTO come denominazione delle esperienze fotografate, usando FSL per il percorso attuale. Le immagini non sono assegnate a un indirizzo quando la fonte non lo prova. Parlare di osservare professionisti, partecipare ad attività, riflettere sulle competenze.',html:`<div class="feature-layout"><div class="feature-copy">${kicker('La formazione scuola-lavoro')}<h2>Quello che studi<br>incontra il lavoro.</h2><p>Stage e attività presso imprese, enti, servizi e organizzazioni del territorio.</p><div class="terms"><span>Osservare</span><span>Collaborare</span><span>Mettersi alla prova</span></div><p class="subline">Esperienze per capire meglio<br>anche le proprie scelte.</p></div><div class="feature-pair">${photo('lavoro',true)}${photo('premio',true)}</div></div>`},
    {id:'fuori-aula',title:'Uscite e attività sul territorio',class:'paper',note:'PDF p.16 più foto social già verificate. Secondo gruppo: CAT con drone/catamarano e fonti Romanico. Non ritagliare il collage in modo da far credere di avere gli originali separati. Le vecchie attività sono esempi documentati, non eventi futuri promessi.',html:`<div class="gallery-head"><div>${kicker('Fuori dall’aula')}<h2>Il territorio diventa<br>un luogo in cui imparare.</h2></div>${gallery('outings')}</div>${galleryPages('outings',[['museo','citta','m9'],['monumenti','romanico2'],['arte','intervista']])}<div class="gallery-footer"><p>Musei · Patrimonio · Uscite didattiche</p><button class="text-button" data-territorio-open>La scuola e il territorio ↗</button><span class="page-count" data-count="outings">1 / 3</span></div>`},
    {id:'erasmus',title:'Erasmus+ e lingue · La scuola in Europa',class:'erasmus',note:'PDF p.17 conservato e valorizzato con una schermata dedicata. Accredito Erasmus+ 2021–2027 attestato dal sito ufficiale. Foto di studenti e docenti estratte dal PDF: non attribuire loro il soggiorno ceco del 2026. La notizia ufficiale documenta accoglienza 18–23 ottobre 2026 di studenti/docenti da Ostrava-Poruba. Non promettere la mobilità a ogni alunno.',html:`<div class="erasmus-top"><div>${kicker('Erasmus+ e lingue')}<h2>La scuola si apre<br><span class="lime">all’Europa.</span></h2></div><p>Mobilità di studenti e docenti, stage e incontri tra culture. Tre lingue, con le certificazioni.</p></div><div class="erasmus-photos">${photo('erasmusStudenti',true)}${photo('erasmusDocenti',true)}</div><div class="erasmus-bottom"><p class="program">Scuola accreditata Erasmus+ · 2021–2027</p><p class="erasmus-langs"><span><b>Inglese</b> Cambridge</span><span><b>Francese</b> DELF</span><span><b>Spagnolo</b> DELE</span></p></div>`},
    {id:'lingue',title:'Lingue e certificazioni',class:'languages paper',note:'PDF p.18: inglese, francese e spagnolo; riferimenti Cambridge English, DELF e DELE. Sono opportunità di preparazione e certificazione, non esiti garantiti o tutte le lingue in ogni indirizzo. Mostrare la foto del laboratorio reale. Possibilità e calendario si approfondiscono con i docenti.',html:`<div>${kicker('Lingue e certificazioni')}<h2>Più lingue.<br>Più modi di incontrarsi.</h2><div class="language-row"><strong>Inglese</strong><span>Cambridge English</span></div><div class="language-row"><strong>Francese</strong><span>DELF</span></div><div class="language-row"><strong>Spagnolo</strong><span>DELE</span></div><p class="languages-note">Laboratori e percorsi di potenziamento<br>per comunicare con maggiore sicurezza.</p></div><div class="languages-photo">${photo('lingue',true)}</div>`},
    {id:'tecnologie',title:'Tecnologie e progetti',class:'navy tech-scene',note:'PDF p.19: strumenti digitali, VR/AR, drone e stampa 3D. Le fotografie generiche VR e drone del PDF non sono riusate come attività reali. La stampa 3D ha una fotografia autentica della macchina; il drone è nel collage ufficiale CAT. Il dettaglio cita VR/AR come temi progettuali della presentazione precedente, non disponibilità garantita in ogni aula.',html:`<div>${kicker('Tecnologie e progetti')}<h2>Dal disegno<br>all’oggetto.<br><span class="lime">Dall’idea alla prova.</span></h2><p class="lead">Rappresentare, programmare, rilevare e costruire: il digitale è uno strumento per capire.</p><div class="tech-words"><span>Stampa 3D</span><span>Rilievo con drone</span><span>Modelli digitali</span></div><button class="text-button" id="technology-details">Altri progetti e strumenti ↗</button></div><div class="tech-photo">${photo('stampa',true)}</div>`},
    window.SCENA_ACCOGLIENZA,
    {id:'vita',title:'La scuola che si vive',class:'paper',note:'Galleria di tutte le 44 immagini reali disponibili, incluse le 14 fornite per Metodologie operative. Ogni fotografia è assegnata a una sola sezione del percorso; il catalogo finale resta il punto per ritrovarle. La foto fornita dall’utente mostra uno degli appuntamenti del progetto Incontri con l’autore; il pannello dell’evento riporta Fascismo in famiglia, di Barbara Serra. Non attribuire data o sede specifica non documentate. Non dichiarare di aver raccolto le 50–55 immagini originariamente desiderate. Distinguere fotografie d’archivio estratte dal PDF da fonti recenti. Non inventare eventi sportivi o attività non fotografate per riempire i vuoti.',html:`${kicker('Vivere la scuola')}<h2>Progetti, incontri, persone.</h2><div class="school-life-grid">${['autore','moClima','romanico3','cultura','progetto','vela2'].map(id=>photo(id,true)).join('')}</div><div class="school-life-bottom"><p>Incontri con l’autore: libri, domande e idee da mettere a confronto.</p><button class="btn" id="open-library">Tutte le esperienze <span aria-hidden="true">↗</span></button></div>`},
    {id:'bussola',title:'La Bussola · Studenti e famiglie',class:'compass-scene',note:'Prova dal palco: invitare uno studente a rispondere a voce con il numero; il docente seleziona e conferma. Prova breve con quattro domande autentiche, oppure tutte le dodici. Il calcolo dei collegamenti è quello della Bussola; quattro risposte danno primi indizi e possono non indicare alcun indirizzo. Mostrare le ragioni, senza presentare il risultato come valutazione delle capacità. Tasti 1–5 per scegliere, Invio per confermare, frecce per spostarsi. Nuova prova azzera soltanto questa dimostrazione. Nessun nominativo, salvataggio o scrittura sui percorsi degli alunni. Chiudere con Esc. QR per continuare a casa.',html:`<div class="compass-layout"><div>${kicker('Per continuare a scegliere')}<h2>La tua <span style="color:#006b43">Bussola.</span></h2><p class="lead">Le curiosità sono un punto di partenza.<br>La scelta resta tua.</p><div class="compass-audiences"><div class="audience"><h3>Sto scegliendo.</h3><p>Esploro interessi, materie e modi di lavorare.</p></div><div class="audience"><h3>Accompagno una scelta.</h3><p>Ascolto, faccio domande e confronto i percorsi.</p></div></div><div class="compass-flow"><span>12 domande</span><i>→</i><span>5 indirizzi</span><i>→</i><span>Attività da provare</span></div><div class="compass-actions"><button class="btn" id="open-demo">Proviamo insieme →</button><a class="text-button" href="https://spaziodocentimeuccimattei.github.io/famiglie.html" target="_blank" rel="noopener">Per le famiglie ↗</a></div><p class="compass-note">Puoi esplorarla con calma, anche insieme a casa.</p></div><div class="qr-card"><img src="assets/qr-bussola.svg" alt="QR per aprire la Bussola"><h3>Apri la Bussola</h3><p>Inquadra e conserva il link.</p><a class="btn" data-esterno href="https://spaziodocentimeuccimattei.github.io/bussola.html" target="_blank" rel="noopener">Apri la Bussola completa ↗</a><a class="text-button" href="https://spaziodocentimeuccimattei.github.io/bussola.html" target="_blank" rel="noopener">Come funziona</a></div></div>`},
    {id:'prossimipassi',title:'Open Day, visite e iscrizioni',class:'navy nextsteps',note:'PDF pp.21 e23: conservare Open Day, visita su appuntamento e iscrizioni; eliminare le date scadute del 2025/26 e il vecchio modulo con link edit. Le nuove date si seguono sul sito ufficiale e con i contatti. La domanda per la prima si presenta su Unica con identità digitale del genitore: non inventare codici o scadenze 2027/28. SIA: prima AFM.',html:`<div>${kicker('Il prossimo passo')}<h2>Vieni a vedere.<br>Fai domande.<br><span class="lime">Prova.</span></h2><p class="lead">Un incontro è l’inizio.<br>La scuola si conosce anche vivendola.</p><div class="btn-row"><a class="btn lime-btn" href="mailto:orientamattei@gmail.com?subject=Orientamento%20-%20Visita%20alla%20sede">Chiedi una visita ↗</a></div></div><div class="nextsteps-list"><div class="nextsteps-item"><small>01</small><div><h3>Open Day e visite</h3><p>Conosci ambienti, docenti e attività. Segui le date comunicate dalla scuola.</p></div></div><div class="nextsteps-item"><small>02</small><div><h3>Confronta gli indirizzi</h3><p>Usa la Bussola e continua il dialogo con la famiglia e con noi.</p></div></div><div class="nextsteps-item"><small>03</small><div><h3>L’iscrizione</h3><p>La domanda per la classe prima si presenta online su Unica. Per SIA si parte da AFM.</p><a class="text-button" href="https://spaziodocentimeuccimattei.github.io/famiglie.html#iscrizione" target="_blank" rel="noopener">I passaggi per la famiglia ↗</a></div></div></div>`},
    {id:'orari',title:'Gli orari della scuola',class:'paper schedule',note:'Aggiornamento del vecchio 8.05: fonte ufficiale https://www.iismeuccimattei.edu.it/orario-lezioni/, revisione 17 ottobre 2026, in vigore dal 19 ottobre e definito provvisorio. Indicare che il quadro è quello attuale 2026/27, non l’orario garantito dell’anno di ingresso 2027/28. Pausa lun/mer/ven/sab 10.20–10.40, mar/gio 10.20–10.35 e12.20–12.35; dettagli nel sito.',html:`<div>${kicker('La giornata a scuola')}<h2>Si comincia<br>alle <span style="color:#006b43">8:30.</span></h2><p class="schedule-date">Orario attuale · 2026/27<br>In vigore dal 19 ottobre 2026.</p></div><div class="schedule-rows"><div class="schedule-row"><p>Lunedì · Mercoledì · Venerdì · Sabato</p><strong>8:30 → 13:30</strong></div><div class="schedule-row"><p>Martedì · Giovedì</p><strong>8:30 → 14:30</strong></div><a class="text-button" href="https://www.iismeuccimattei.edu.it/orario-lezioni/" target="_blank" rel="noopener">Consulta l’orario aggiornato ↗</a></div>`},
    {id:'raggiungerci',title:'Dove siamo · Come raggiungerci',class:'reach',note:'Le prime pagine logistiche del PDF sono qui alla fine per richiesta esplicita. Conservare Trenitalia, ARST e CTM, indirizzo via Ugo Foscolo48. Le stime a piedi del vecchio PDF (1/3/6 minuti) non sono state riverificate: non presentarle come tempi certi. Mappa con destinazione corretta, nessuna geolocalizzazione o dati personali richiesti.',html:`<div class="reach-photo"><img src="assets/scuola.webp" alt="La sede di Decimomannu"><div class="location"><strong>Via Ugo Foscolo, 48</strong><span>09033 Decimomannu</span></div></div><div class="reach-copy">${kicker('Dove siamo')}<h2>Ci raggiungi<br>anche con i<br>mezzi pubblici.</h2><div class="transport-list"><div class="transport"><strong>Trenitalia</strong><span>Treno</span></div><div class="transport"><strong>ARST</strong><span>Autobus</span></div><div class="transport"><strong>CTM</strong><span>Autobus</span></div></div><p class="subline">Stazione e fermate nel centro abitato.<br>Verifica linee e orari per il tuo paese.</p><a class="btn" href="https://www.google.com/maps/search/?api=1&query=IIS+Meucci+Mattei+Via+Ugo+Foscolo+48+Decimomannu" target="_blank" rel="noopener">Apri la mappa ↗</a></div>`},
    {id:'contatti',title:'Salva telefono ed email',class:'navy closing',note:'Lasciare questa schermata mentre si raccolgono le domande. Invitare esplicitamente a segnare telefono ed email. QR Contatti contiene la vCard con il numero della SEDE Decimomannu; QR Bussola rimanda alla pagina pubblica verificata. E-mail istituzionale e PEC nei dettagli vCard e nel materiale di riferimento. Non usare il numero della sede centrale al posto di quello della sede Mattei.',html:`<div>${kicker('Restiamo in contatto')}<h2>Segna il numero.<br>Salva l’email.<br><span class="lime">La scelta continua.</span></h2><p class="school-full">IIS Meucci - Mattei | Decimomannu</p><div class="big-contacts"><a class="phone" href="tel:+390704657043">070 4657043</a><a class="email" href="mailto:orientamattei@gmail.com">orientamattei@gmail.com</a></div><div class="btn-row"><button class="btn light" data-save-contact>Salva il contatto ↓</button><a class="text-button" href="https://www.iismeuccimattei.edu.it/" target="_blank" rel="noopener">Il sito della scuola ↗</a></div><p class="official-mail">Segreteria: <a href="mailto:cais033004@istruzione.it">cais033004@istruzione.it</a></p></div><div class="qr-card"><img id="final-qr" src="assets/qr-contatti.svg" alt="QR per salvare i contatti della sede"><h3 id="final-qr-title">La scuola, in rubrica.</h3><p id="final-qr-copy">Inquadra e salva telefono ed email.</p></div>`}
  ];
  sections[0].html+=`<div class="boot-screen" aria-hidden="true"><div class="boot-grid"></div><svg class="boot-circuits" viewBox="0 0 1600 844" preserveAspectRatio="none"><path d="M0 135 H270 L390 255 H620 L800 364"/><path d="M1600 135 H1330 L1210 255 H980 L800 364"/><path d="M0 710 H260 L420 550 H620 L800 364"/><path d="M1600 710 H1340 L1180 550 H980 L800 364"/><path d="M350 0 V110 L570 330 H710 L800 364"/><path d="M1250 0 V110 L1030 330 H890 L800 364"/><path d="M570 844 V680 L710 540 V450 L800 364"/><path d="M1030 844 V680 L890 540 V450 L800 364"/></svg><div class="boot-core"><i></i><i></i><i></i></div><div class="boot-charge"></div></div>`;
  sections[sections.findIndex(s=>s.id==='metodo')]=window.SCENA_METODO;
  sections.splice(3,0,...window.SCUOLA_OGGI);
  sections.splice(2,0,window.SCENA_COETANEI);
  {const P=window.PERCORSO,byId=Object.fromEntries(sections.map(s=>[s.id,s]));Object.assign(byId,P.scenes);
   sections.splice(0,sections.length,...P.order.map(id=>byId[id]).filter(Boolean));
   sections.forEach(s=>{s.chapter=P.chapterOf(s.id);s.say=P.say[s.id]||''});}
  $('slides').innerHTML=sections.map((s,i)=>`<section class="scene ${s.class}" id="${s.id}" data-title="${escape(s.title)}" ${s.course?`data-course="${s.course}" style="--course:${s.color}"`:''} aria-hidden="true" aria-label="${i+1}. ${escape(s.title)}">${s.html}</section>`).join('');
  InformazioniScuola.localize($('slides'));
  const nodes=[...document.querySelectorAll('.scene')];let current=0, chapter=0, explore=false, controlsTimer, musicDucked=false,viewerPreviousMix=null;
  const media=$('history-video'), viewer=$('viewer');
  // Le schermate «Approfondimenti» stanno dopo «Grazie» e si leggono in Esplora: il percorso lineare finisce a LIN-1.
  const EXTRA=window.PERCORSO.extra||[], LIN=sections.filter(s=>!EXTRA.includes(s.id)).length;
  const autoplaySlides=sections.flatMap((section,index)=>{
    const seconds=window.PERCORSO.autoplaySeconds[section.id];
    return seconds?[{index,seconds}]:[];
  });
  const playButton=$('play-button');
  let autoplayPosition=-1, autoplayTimer, autoplayMusic=true, coverRequest=0;

  function updateProgress(){
    const playing=autoplayPosition>=0;
    const position=playing?autoplayPosition:current;
    const total=playing?autoplaySlides.length:LIN;
    const label=playing?'Play':window.PERCORSO.chapters[sections[current].chapter].label;
    $('counter').innerHTML=position<total?`${String(position+1).padStart(2,'0')} / ${total}<span class="counter-act"> · ${escape(label)}</span>`:'Approfondimento · solo in Esplora';
    $('progress').style.width=`${Math.min(1,(position+1)/total)*100}%`;
  }

  function scheduleAutoplay(){
    clearTimeout(autoplayTimer);
    if(autoplayPosition<0||document.hidden)return;
    autoplayTimer=setTimeout(()=>{
      autoplayPosition=(autoplayPosition+1)%autoplaySlides.length;
      show(autoplaySlides[autoplayPosition].index,{automatic:true});
      scheduleAutoplay();
    },autoplaySlides[autoplayPosition].seconds*1000);
  }

  function setPlayButton(playing){
    const label=playing?'Stop':'Play';
    const action=playing?'Ferma la presentazione automatica':'Avvia la presentazione automatica';
    playButton.innerHTML=`<span aria-hidden="true">${playing?'■':'▶'}</span> ${label}`;
    playButton.title=playing?`${action} (Esc)`:action;
    playButton.setAttribute('aria-label',`${label}: ${action.toLowerCase()}`);
  }

  function startAutoplay(){
    coverRequest++;
    document.querySelectorAll('.scene video').forEach(video=>video.pause());
    explore=false;
    document.body.classList.remove('explore');
    document.body.classList.add('auto-playing');
    $('explore-button').textContent='Esplora';
    window.scrollTo(0,0);
    autoplayPosition=0;
    show(autoplaySlides[0].index,{automatic:true});
    setPlayButton(true);
    const cover=$('benvenuti');
    cover.classList.remove('started');
    void cover.offsetWidth;
    cover.classList.add('started');
    if(autoplayMusic){
      Sottofondo.intro().catch(()=>{});
      Sottofondo.setEnabled(true).then(soundUI).catch(soundUnavailable);
    }else{
      Sottofondo.stopIntro();
      Sottofondo.setEnabled(false,{immediate:true});
      soundUI();
    }
    scheduleAutoplay();
  }

  function stopAutoplay(){
    if(autoplayPosition<0)return;
    clearTimeout(autoplayTimer);
    autoplayPosition=-1;
    document.body.classList.remove('auto-playing');
    $('benvenuti').classList.remove('started');
    Sottofondo.stopIntro();
    Sottofondo.setEnabled(false,{immediate:true});
    setSoundPanel(false);
    setPlayButton(false);
    soundUI();
    updateProgress();
  }
  // «Tocca a voi»: una domanda alla volta; avanti e indietro scorrono le domande prima di cambiare schermata.
  function toccaSet(i,step){
    const node=nodes[i],qs=[...node.querySelectorAll('.tocca-q')];if(!qs.length)return;
    step=Math.max(0,Math.min(qs.length-1,step));node.dataset.step=step;
    qs.forEach((q,k)=>{q.classList.toggle('on',k===step);q.classList.toggle('via',k<step);q.setAttribute('aria-hidden',String(!explore&&k!==step))});
    node.querySelectorAll('.tocca-dots span').forEach((d,k)=>d.classList.toggle('on',k<=step));
    const c=node.querySelector('.tocca-count');if(c)c.textContent=`Domanda ${step+1} di ${qs.length}`;
  }
  function advance(dir){
    stopAutoplay();
    if(!explore){
      const node=nodes[current],qs=node.querySelectorAll('.tocca-q');
      if(qs.length){const st=+(node.dataset.step||0);
        if(dir>0&&st<qs.length-1){toccaSet(current,st+1);$('announcer').textContent=qs[st+1].textContent;return}
        if(dir<0&&st>0){toccaSet(current,st-1);$('announcer').textContent=qs[st-1].textContent;return}}
      if(current<LIN&&current+dir>=LIN)return;
    }
    show(current+dir);
  }
  function resize(){document.documentElement.style.setProperty('--scale',Math.min(innerWidth/1600,innerHeight/900))}
  function updateNotes(){
    try{localStorage.setItem('mattei-v02-relatore',JSON.stringify({index:current,total:LIN,title:sections[current].title,note:sections[current].note,say:sections[current].say,minutes:window.PERCORSO.minutes[sections[current].id]||0,plannedStart:sections.slice(0,current).reduce((t,x)=>t+(window.PERCORSO.minutes[x.id]||0),0),optional:window.PERCORSO.optional.includes(sections[current].id),chapter:`${sections[current].chapter+1} · ${window.PERCORSO.chapters[sections[current].chapter].label}`,next:sections[current+1]?.title||'Fine',updated:Date.now()}))}catch(_){}
  }
  function show(index,{scroll=true,automatic=false}={}){
    if(!automatic)stopAutoplay();
    index=Math.max(0,Math.min(sections.length-1,index));
    if(index!==current)document.querySelectorAll('.scene video').forEach(v=>v.pause());
    if(current===0&&index!==current){Sottofondo.stopIntro();$('benvenuti').classList.remove('started')}
    if(current===0&&index>0){try{if(!localStorage.getItem('mattei-v02-start'))localStorage.setItem('mattei-v02-start',String(Date.now()))}catch(_){}}
    if(nodes[index].querySelector('.tocca-q'))toccaSet(index,index<current?99:0);
    current=index;
    document.body.classList.toggle('on-finale',sections[current].id==='grazie');
    const focused=document.activeElement;if(!explore&&focused&&focused.closest('.scene')!==nodes[current]&&focused.closest('.scene'))focused.blur();
    nodes.forEach((node,i)=>{node.classList.toggle('active',i===current);node.setAttribute('aria-hidden',String(!explore&&i!==current));node.inert=!explore&&i!==current});
    updateProgress();
    $('previous').disabled=current===0;$('next').disabled=current===LIN-1||current===sections.length-1;
    document.querySelectorAll('#index-list button').forEach((b,i)=>{b.setAttribute('aria-current',String(i===current))});
    history.replaceState(null,'',`#${current+1}`);updateNotes();
    $('announcer').textContent=`${current+1} di ${sections.length}: ${sections[current].title}`;
    if(explore&&scroll)nodes[current].scrollIntoView({behavior:'smooth',block:'start'});
  }
  $('index-list').innerHTML=window.PERCORSO.chapters.map((c,n)=>`<h3 class="index-act"><span>${n+1}</span>${escape(c.label)}<em>${c.extra?'in Esplora':`${String(c.ids.reduce((t,id)=>t+(window.PERCORSO.minutes[id]||0),0)).replace('.',',')} min`}</em></h3>${sections.map((s,i)=>s.chapter===n?`<button data-section="${i}"><span>${String(i+1).padStart(2,'0')}</span>${escape(s.title)}</button>`:'').join('')}`).join('');
  document.querySelector('.progress-line').insertAdjacentHTML('beforeend',window.PERCORSO.chapters.slice(1).filter(c=>!c.extra).map(c=>`<i style="left:${sections.findIndex(s=>s.id===c.ids[0])/LIN*100}%"></i>`).join(''));
  function toggleExplore(){stopAutoplay();explore=!explore;document.body.classList.toggle('explore',explore);$('explore-button').textContent=explore?'Presenta':'Esplora';if(!explore){window.scrollTo(0,0);startPresentation()}else show(current)}
  async function startCover(kind){
    const request=++coverRequest;
    const cover=$('benvenuti');
    if(kind==='audio'){try{await Sottofondo.intro()}catch(_){}}
    else {Sottofondo.stopIntro();await Sottofondo.setEnabled(false)}
    if(request!==coverRequest)return;
    try{localStorage.removeItem('mattei-v02-start')}catch(_){}
    cover.classList.remove('started');void cover.offsetWidth;cover.classList.add('started');
    if(kind==='audio'){try{await Sottofondo.setEnabled(true)}catch(_){}}
    if(request!==coverRequest)return;
    soundUI();
    $('start-actions').innerHTML='<button class="btn" data-jump="imparare">Scopri la scuola <span aria-hidden="true">→</span></button><button class="quiet-start" data-start="audio">Riprova l’apertura ↻</button>';
  }
  // «Presenta»: dalla lettura libera si torna alla presentazione vera, a schermo intero, con animazioni e musica
  async function startPresentation(){
    {const h=document.querySelector('.ruota-hint');if(h){h.style.animation='none';void h.offsetWidth;h.style.animation=''}}
    // lo schermo intero solo dove il browser lo consente (su iPhone non c'è per le pagine)
    try{const el=document.documentElement;if(!document.fullscreenElement&&typeof el.requestFullscreen==='function'&&!matchMedia('(pointer:coarse) and (max-width:900px)').matches)await el.requestFullscreen()}catch(_){}
    if(autoplayPosition>=0)return;
    if(current===0){show(0);await startCover('audio');return}
    const node=nodes[current];node.classList.remove('active');void node.offsetWidth;show(current);
    try{if(!Sottofondo.enabled)await Sottofondo.setEnabled(true)}catch(_){}
    soundUI();
  }

  function flashControls(){document.body.classList.add('controls-visible');clearTimeout(controlsTimer);controlsTimer=setTimeout(()=>document.body.classList.remove('controls-visible'),2800)}
  async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(_){}flashControls()}
  function soundUI(){
    $('music-toggle').textContent=Sottofondo.enabled?'Spegni musica':'Attiva musica';$('music-button').style.color=Sottofondo.enabled?'#b6e68d':'#fff';
    $('music-button').setAttribute('aria-label',Sottofondo.enabled?'Musica attiva: impostazioni audio':'Musica spenta: impostazioni audio');
  }
  function setSoundPanel(open){
    const panel=$('sound-panel'), button=$('music-button');
    if(!open&&panel.contains(document.activeElement))button.focus();
    panel.hidden=!open;
    button.setAttribute('aria-expanded',String(open));
  }
  function soundUnavailable(){soundUI();$('music-toggle').textContent='Audio non disponibile'}
  async function musicToggle(){
    autoplayMusic=!Sottofondo.enabled;
    if(!autoplayMusic)Sottofondo.stopIntro();
    try{await Sottofondo.setEnabled(autoplayMusic,{immediate:!autoplayMusic});soundUI()}catch(_){soundUnavailable()}
  }
  function openIndex(){stopAutoplay();$('index-dialog').showModal()}
  function duck(value){musicDucked=value;Sottofondo.duck(value)}
  function showChapter(index){
    chapter=index;const c=D.chapters[index];
    $('history-year').textContent=c.year;$('history-title').textContent=c.title;$('history-copy').textContent=c.copy;
    $('history-course-map').innerHTML=c.map;
    document.querySelectorAll('[data-chapter]').forEach((b,i)=>{b.classList.toggle('active',i===index);b.setAttribute('aria-pressed',String(i===index))});
  }
  function loadChapter(index){
    // un solo video: il capitolo porta il video al suo momento, senza cambiare file
    media.pause();showChapter(index);const c=D.chapters[index];
    try{media.currentTime=c.start}catch(_){}
    $('play-label').textContent=`${c.playLabel} · dal minuto ${Math.floor(c.start/60)}:${String(Math.round(c.start%60)).padStart(2,'0')}`;$('history-play').hidden=false;
  }
  function openViewer(html){document.querySelectorAll('.scene video').forEach(v=>v.pause());$('viewer-content').innerHTML=html;InformazioniScuola.localize($('viewer-content'));if(!viewer.open)viewer.showModal();duck(false)}
  function viewPhoto(id,fromLibrary=false){const p=D.photos[id];if(viewerPreviousMix===null)viewerPreviousMix=Sottofondo.mode;Sottofondo.setMode('media');openViewer(`<figure><img src="assets/${p.file}" alt="${escape(p.caption)}"><figcaption>${escape(p.caption)}</figcaption>${fromLibrary?'<button class="text-button" id="back-library">← Tutte le esperienze</button>':''}</figure>`)}
  function openLibrary(group='Tutte'){
    const groups=['Tutte',...new Set(Object.values(D.photos).map(p=>p.group))];
    openViewer(`<div class="library"><h2>Le esperienze della scuola</h2><div class="library-filter">${groups.map(g=>`<button data-library-group="${g}" class="${g===group?'active':''}">${g}</button>`).join('')}</div><div class="library-grid">${Object.entries(D.photos).filter(([_,p])=>group==='Tutte'||p.group===group).map(([id,p])=>`<button class="library-item" data-library-photo="${id}"><img src="assets/${p.file}" alt="${escape(p.caption)}" loading="lazy"><span>${escape(p.caption)}</span></button>`).join('')}</div></div>`);
  }
  function openDemo(){window.BussolaPalco.open()}
  function saveContact(){const a=document.createElement('a');a.href='assets/scuola.vcf';a.download='IIS-Meucci-Mattei-Decimomannu.vcf';a.click()}
  function openNotes(){updateNotes();const win=window.open('relatore.html','mattei-relatore','width=740,height=800');if(win)win.focus()}
  // Una scelta nella schermata restituisce il controllo prima che si apra un dettaglio.
  $('slides').addEventListener('click',event=>{
    if(event.target.closest('button,a,input,select,summary,video'))stopAutoplay();
  },true);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&autoplayPosition>=0)Sottofondo.stopIntro();
    scheduleAutoplay();
  });
  document.addEventListener('click',async event=>{
    const b=event.target.closest('button');if(!b)return;
    if(b.dataset.close){$(b.dataset.close).close();return}
    if(b.dataset.photo){viewPhoto(b.dataset.photo);return}
    if(b.dataset.jump){show(sections.findIndex(s=>s.id===b.dataset.jump));return}
    if(b.dataset.section!==undefined){$('index-dialog').close();show(+b.dataset.section);return}
    if(b.dataset.start){await startCover(b.dataset.start);return}
    if(b.dataset.playVideo){try{await $(b.dataset.playVideo).play()}catch(_){}return}
    if(b.dataset.chapter!==undefined){loadChapter(+b.dataset.chapter);return}
    if(b.dataset.courseTab){const c=D.courses.find(c=>c.id===b.dataset.courseTab),i=+b.dataset.tab,panel=$(`panel-${c.id}`);panel.innerHTML=c.panels[i];panel.setAttribute('aria-labelledby',b.id);document.querySelectorAll(`[data-course-tab="${c.id}"]`).forEach(tab=>{tab.setAttribute('aria-selected',String(tab===b));tab.tabIndex=tab===b?0:-1});return}
    if(b.dataset.gallery){const g=$(b.dataset.gallery),pages=[...g.children],page=(+g.dataset.page+(+b.dataset.direction)+pages.length)%pages.length;g.dataset.page=page;pages.forEach((p,i)=>{p.classList.toggle('active',i===page);p.inert=i!==page});document.querySelector(`[data-count="${g.id}"]`).textContent=`${page+1} / ${pages.length}`;return}
    if(b.dataset.libraryGroup){openLibrary(b.dataset.libraryGroup);return}
    if(b.dataset.libraryPhoto){viewPhoto(b.dataset.libraryPhoto,true);return}
    if(b.dataset.mix){Sottofondo.setMode(b.dataset.mix);document.querySelectorAll('[data-mix]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));return}
    if(b.dataset.finalQr){const isContacts=b.dataset.finalQr==='contacts';$('final-qr').src=`assets/qr-${isContacts?'contatti':'bussola'}.svg`;$('final-qr').alt=isContacts?'QR per salvare i contatti della sede':'QR per aprire la Bussola';$('final-qr-title').textContent=isContacts?'La scuola, in rubrica.':'La tua Bussola.';$('final-qr-copy').textContent=isContacts?'Inquadra e salva telefono ed email.':'Conserva il link e continua a esplorare.';document.querySelectorAll('[data-final-qr]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));return}
    if(b.hasAttribute('data-save-contact')||b.id==='save-contact'){saveContact();return}
    switch(b.id){
      case'next':advance(1);break;case'previous':advance(-1);break;
      case'fullscreen':fullscreen();break;case'explore-button':toggleExplore();break;
      case'index-button':openIndex();break;
      case'play-button':if(autoplayPosition>=0)stopAutoplay();else startAutoplay();break;
      case'notes-button':openNotes();break;
      case'history-play':try{await media.play()}catch(_){}break;
      
      case'sound-test':try{await Sottofondo.intro()}catch(_){}break;
      case'open-library':case'back-library':openLibrary();break;
      case'open-demo':openDemo();break;
      case'music-button':setSoundPanel($('sound-panel').hidden);break;
      case'music-toggle':if(autoplayPosition>=0)setSoundPanel(false);await musicToggle();break;
      case'evening-details':openViewer('<div class="demo-modal"><h2>Riprendere gli studi, la sera.</h2><p class="demo-context">I percorsi di secondo livello si articolano in tre periodi didattici. Riconoscono crediti formali, non formali e informali e costruiscono un patto formativo personalizzato.</p><p class="demo-context">Sono rivolti agli adulti, anche lavoratori o persone che hanno interrotto gli studi. Per eventuali ammissioni dai 16 anni, riconoscimento dei crediti, attivazione dei corsi e orario del proprio percorso occorre rivolgersi alla scuola.</p><a class="btn" href="mailto:orientamattei@gmail.com?subject=Informazioni%20corsi%20serali">Chiedi informazioni ↗</a></div>');break;
      case'technology-details':openViewer('<div class="demo-modal"><h2>Strumenti per esplorare e progettare.</h2><p class="demo-context">Stampa 3D, rilievo aerofotogrammetrico con drone e modelli digitali collegano osservazione, rappresentazione e progetto.</p><p class="demo-context">Tra i temi dei progetti presentati dalla scuola compaiono anche realtà virtuale e realtà aumentata. Puoi chiedere ai docenti quali esperienze sono previste nel percorso che ti interessa.</p><p class="demo-context">Nel CAT si incontrano anche la lettura degli edifici, l’energia e la documentazione del patrimonio.</p></div>');break;
    }
  });
  $('cost-slider').addEventListener('input',event=>{const cost=+event.target.value,result=1200-cost;$('cost-value').textContent=cost.toLocaleString('it-IT');$('result-value').textContent=`${result>0?'+':''}${result}`});
  $('music-volume').addEventListener('input',event=>Sottofondo.setVolume(+event.target.value/100));
  media.addEventListener('play',()=>{$('history-play').hidden=true;duck(true)});
  media.addEventListener('pause',()=>{duck(false)});media.addEventListener('ended',()=>{duck(false);$('play-label').textContent='Riguarda il video';$('history-play').hidden=false});
  // video con pulsante in sovrimpressione (schermata finale): la musica si abbassa mentre parla la voce
  document.querySelectorAll('video[data-overlay]').forEach(v=>{const o=$(v.dataset.overlay);v.addEventListener('play',()=>{o.hidden=true;duck(true)});v.addEventListener('pause',()=>duck(false));v.addEventListener('ended',()=>{duck(false);o.hidden=false})});
  // mentre il video scorre, si accende il capitolo che si sta guardando
  media.addEventListener('timeupdate',()=>{const t=media.currentTime;let k=0;D.chapters.forEach((c,i)=>{if(t>=c.start-0.3)k=i});if(k!==chapter)showChapter(k)});
  viewer.addEventListener('close',()=>{viewer.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load()});$('viewer-content').innerHTML='';duck(false);if(viewerPreviousMix!==null){Sottofondo.setMode(viewerPreviousMix);viewerPreviousMix=null}});
  viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close()});
  document.addEventListener('keydown',event=>{
    const target=event.target;
    if(event.key==='Escape'&&autoplayPosition>=0)stopAutoplay();
    if(target.closest('[role=tablist]')&&['ArrowRight','ArrowLeft','Home','End'].includes(event.key)){
      event.preventDefault();const tabs=[...target.closest('[role=tablist]').querySelectorAll('button')],i=tabs.indexOf(target),n=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[n].click();tabs[n].focus();return;
    }
    if(target.matches('input,textarea,select')||target.isContentEditable)return;
    if(viewer.open||$('index-dialog').open)return;
    if(event.key==='Escape'){setSoundPanel(false);return}
    if(event.key===' '&&target.closest('button,a,video'))return;
    if(['ArrowRight','PageDown',' '].includes(event.key)){event.preventDefault();advance(1)}
    if(['ArrowLeft','PageUp'].includes(event.key)){event.preventDefault();advance(-1)}
    if(event.key==='Home'){event.preventDefault();show(0)}if(event.key==='End'){event.preventDefault();show(LIN-1)}
    if(event.key.toLowerCase()==='f')fullscreen();if(event.key.toLowerCase()==='n')openNotes();
    if(event.key.toLowerCase()==='i')openIndex();if(event.key.toLowerCase()==='m')musicToggle();
  });
  window.addEventListener('resize',resize);window.addEventListener('hashchange',()=>show(hashIndex()));
  window.addEventListener('mousemove',flashControls,{passive:true});window.addEventListener('touchstart',flashControls,{passive:true});
  function hashIndex(){const hash=location.hash.slice(1),n=Number(hash);return Number.isFinite(n)&&n>0?n-1:Math.max(0,sections.findIndex(s=>s.id===hash))}
  window.addEventListener('storage',event=>{if(event.key==='mattei-v02-command'){try{const c=JSON.parse(event.newValue);if(c.action==='next')advance(1);if(c.action==='previous')advance(-1);if(c.action==='go')show(c.index)}catch(_){}}});
  document.querySelectorAll('.gallery-pages').forEach(g=>[...g.children].forEach((p,i)=>p.inert=i!==0));
  resize();if(Math.min(innerWidth,screen.width)<760&&screen.height>screen.width){explore=true;document.body.classList.add('explore');$('explore-button').textContent='Presenta';resize()}
  show(hashIndex(),{scroll:false});flashControls();
  window.MatteiPresentation={get current(){return current},get total(){return sections.length},show,get explore(){return explore},get photos(){return Object.keys(D.photos).length}};
})();

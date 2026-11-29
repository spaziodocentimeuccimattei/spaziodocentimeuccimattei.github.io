/* Fonti e corrispondenze complete in STORYBOARD.md e FONTI.md. */
window.SCUOLA = {
  photos: {
    moDigitale:{file:"mo-digitale-ia.jpg",caption:"Digitale e IA · Esplorare strumenti, verificare e capire",group:"Metodologie operative · SSAS"},
    moScrittura:{file:"mo-scrittura.jpg",caption:"Scrittura autobiografica · Conoscersi, raccontarsi e ascoltare",group:"Metodologie operative · SSAS"},
    moAmicizia:{file:"mo-amicizia.jpg",caption:"Relazioni · Conoscersi e stare bene insieme",group:"Metodologie operative · SSAS"},
    moOrientamento:{file:"mo-orientamento-digitale.jpg",caption:"Orientamento e strumenti digitali · Imparare facendo",group:"Metodologie operative · SSAS"},
    moPartecipazione:{file:"mo-partecipazione.jpg",caption:"Partecipazione · Dare spazio alle idee degli studenti",group:"Metodologie operative · SSAS"},
    moRelazioni:{file:"mo-relazioni.jpg",caption:"Metodologie operative · Relazioni e collaborazione nel gruppo",group:"Metodologie operative · SSAS"},
    moManipolazione:{file:"mo-manipolazione.jpg",caption:"Manipolazione artistica · Progettare e costruire materiali",group:"Metodologie operative · SSAS"},
    moAnimazione:{file:"mo-animazione.jpg",caption:"Animazione · Dare forma a idee e personaggi",group:"Metodologie operative · SSAS"},
    moCooperazione:{file:"mo-cooperazione.jpg",caption:"Attività di gruppo · Coordinarsi, provare e collaborare",group:"Metodologie operative · SSAS"},
    moSimulazione:{file:"mo-simulazione.jpg",caption:"Sperimentazione · Inventare e provare attività insieme",group:"Metodologie operative · SSAS"},
    moClima:{file:"mo-clima.jpg",caption:"Vita del gruppo · Complicità, sorrisi e amicizia",group:"Metodologie operative · SSAS"},
    moRolePlaying:{file:"mo-role-playing.jpg",caption:"Role playing e lavoro di gruppo · Esplorare ruoli e punti di vista",group:"Metodologie operative · SSAS"},
    moSensoriale:{file:"mo-sensoriale.jpg",caption:"Laboratorio sensoriale · Osservare e confrontare le percezioni",group:"Metodologie operative · SSAS"},
    moSanitaSociale:{file:"mo-sanita-sociale.jpg",caption:"Sanità e sociale · Sperimentare strumenti e situazioni in laboratorio",group:"Metodologie operative · SSAS"},

    scuola:{file:'scuola.webp',caption:'La sede di Decimomannu · Via Ugo Foscolo 48',group:'Spazi'},
    scienze:{file:'scienze.jpg',caption:'Scienze · Osservare e sperimentare in laboratorio',group:'Laboratori'},
    lingue:{file:'lingue.jpg',caption:'Lingue · Gli strumenti per comunicare',group:'Laboratori'},
    informatica:{file:'informatica.jpg',caption:'Informatica · Lavorare con dati e strumenti digitali',group:'Laboratori'},
    musica:{file:'musica.jpg',caption:'Aula musica · Suonare e ascoltare insieme',group:'Laboratori'},
    topografia:{file:'topografia.jpg',caption:'Topografia e disegno · Strumenti per leggere gli spazi',group:'Laboratori'},
    scrittura:{file:'metodologie-gruppo.jpg',caption:'Scrittura autobiografica · Raccontarsi e ascoltare',group:'Laboratori'},
    creativita:{file:'metodologie-creativita.jpg',caption:'Laboratorio creativo · Progettare attività insieme',group:'Laboratori'},
    progetto:{file:'metodologie-progetto.jpg',caption:'Metodologie operative · Dall’idea al progetto di intervento',group:'Laboratori'},
    lavoro:{file:'pcto-lavoro.jpg',caption:'PCTO · Incontrare contesti di lavoro e professionisti',group:'Esperienze'},
    premio:{file:'progetto-premio.jpg',caption:'Progetti · Presentare il lavoro realizzato',group:'Esperienze'},
    monumenti:{file:'monumenti-aperti.jpg',caption:'Monumenti Aperti · Gli studenti raccontano il patrimonio',group:'Territorio'},
    museo:{file:'uscita-museo.jpg',caption:'Uscite didattiche · Conoscere attraverso i luoghi',group:'Territorio'},
    citta:{file:'uscita-citta.jpg',caption:'In viaggio · La città diventa un’aula',group:'Territorio'},
    m9:{file:'museo-m9.jpg',caption:'M9, Museo del ’900 · Incontrare la storia',group:'Territorio'},
    intervista:{file:'territorio-intervista.jpg',caption:'Territorio · Raccontare un’esperienza',group:'Territorio'},
    cultura:{file:'cultura-sarda.jpg',caption:'Uscite didattiche · Conoscere la cultura della Sardegna',group:'Territorio'},
    arte:{file:'arte-strada.jpg',caption:'Arte e territorio · Osservare e interpretare',group:'Territorio'},
    erasmusStudenti:{file:'erasmus-studenti.jpg',caption:'Erasmus+ · Esperienze europee degli studenti',group:'Europa'},
    erasmusDocenti:{file:'erasmus-docenti.jpg',caption:'Erasmus+ · Formazione e scambio tra docenti',group:'Europa'},
    stampa:{file:'stampa-3d.jpg',caption:'Tecnologie · Dalla rappresentazione alla stampa 3D',group:'Laboratori'},
    insieme:{file:'lavoro-insieme.jpg',caption:'In classe · Imparare con gli altri',group:'Laboratori'},
    romanico1:{file:'romanico-1.jpg',caption:'Giovani guide del Romanico · Raccontare un monumento',group:'Territorio'},
    romanico2:{file:'romanico-2.jpg',caption:'Giovani guide del Romanico · Prepararsi sul campo',group:'Territorio'},
    romanico3:{file:'romanico-3.jpg',caption:'Giovani guide del Romanico · Patrimonio e partecipazione',group:'Territorio'},
    vela1:{file:'vela-1.jpg',caption:'Vela accessibile · Partecipare all’esperienza insieme',group:'Inclusione'},
    vela2:{file:'vela-2.jpg',caption:'Vela accessibile · Collaborare in barca',group:'Inclusione'},
    vela3:{file:'vela-3.jpg',caption:'Vela accessibile · Relazioni, autonomia e collaborazione',group:'Inclusione'},
    autore:{file:'incontro-autore-barbara-serra.jpg',caption:'Incontri con l’autore · Fascismo in famiglia, di Barbara Serra',group:'Lettura e incontri'},
    cat:{file:'pcto-cat.jpg',caption:'PCTO CAT · Stage, catamarano e rilievo con drone',group:'Esperienze'}
  },
  // Ordine dei video nella presentazione: CAT, AFM, SIA, Turismo, SSAS. Ogni indirizzo ha il suo video definitivo in assets/video.
  courses:[
    {id:'cat',video:{src:'assets/video/cat.mp4',poster:'assets/video/cat-copertina.jpg',durata:'1:40',durataEstesa:'1 minuto e 40 secondi',sottotitoli:false},code:'CAT',name:'Liceo tecnologico per le costruzioni, l’ambiente e il territorio',field:'Spazi, sostenibilità, progetto',question:'Come progetti spazi che funzionano meglio?',color:'#79cf1b',photo:'cat',visual:'Rilievo + progetto + energia',subjects:['Progettazione, costruzioni e impianti','Rilievo e geomatica','Estimo','Cantiere e sicurezza','Tecnologie digitali e BIM'],panels:[
      '<p>Misuri, rappresenti e progetti. Usi strumenti digitali, rilievo e modelli per leggere edifici e territorio.</p><p class="small-note">Il CAT quinquennale fa parte dell’offerta della sede. La proposta quadriennale 4+2 per il 2027/28 è in attesa di conferma.</p>',
      '<p>Dopo il diploma puoi scegliere università, ITS Academy o lavoro. Nella filiera 4+2 il diploma quadriennale ha lo stesso valore legale del quinquennale e il biennio ITS è facoltativo.</p><p class="small-note">Ingegneria, architettura, agraria, studi tecnici e costruzioni. La libera professione richiede il percorso e l’abilitazione previsti.</p>'
    ]},
    {id:'afm',video:{src:'assets/video/afm.mp4',poster:'assets/video/afm-copertina.jpg',durata:'1:40',durataEstesa:'1 minuto e 40 secondi',sottotitoli:true},code:'AFM',name:'Liceo tecnologico per l’amministrazione, la finanza e il marketing',field:'Economia, risorse, decisioni',question:'Come trasformi un’idea in un’attività?',color:'#00823f',subjects:['Economia aziendale','Diritto','Economia politica','Informatica','Due lingue straniere'],panels:[
      '<p>Leggi dati economici, organizzi risorse, confronti costi e prendi decisioni.</p><p>Impari a capire come funziona un’impresa.</p>',
      '<p>Università in ambito economico e giuridico, ITS Academy, attività amministrative e aziendali.</p><p class="small-note">Uffici contabili, aziende finanziarie, assicurazioni e pubblica amministrazione: accessi e mansioni richiedono i rispettivi requisiti.</p>'
    ]},
    {id:'sia',video:{src:'assets/video/sia.mp4',poster:'assets/video/sia-copertina.jpg',durata:'1:37',durataEstesa:'1 minuto e 37 secondi',sottotitoli:true},code:'SIA',name:'Sistemi informativi aziendali · articolazione AFM',field:'Dati, programmi, soluzioni',question:'Come può un programma semplificare un’attività?',color:'#58bba9',photo:'informatica',visual:'Informatica + economia',subjects:['Informatica','Economia aziendale','Diritto','Economia politica','Lingue straniere'],panels:[
      '<p>Organizzi informazioni, descrivi processi e progetti soluzioni digitali per le organizzazioni.</p><p class="small-note">SIA si sceglie dal terzo anno, dopo il biennio AFM. In prima ci si iscrive ad AFM.</p>',
      '<p>Università in ambito informatico ed economico-giuridico, ITS Academy e sistemi informativi aziendali.</p><p class="small-note">Software, elaborazione dati, assistenza informatica, credito, assicurazioni e pubblica amministrazione, secondo i requisiti dei ruoli.</p>'
    ]},
    {id:'turismo',video:{src:'assets/video/turismo.mp4',poster:'assets/video/turismo-copertina.jpg',durata:'1:24',durataEstesa:'1 minuto e 24 secondi',sottotitoli:true},code:'Turismo',name:'Liceo tecnologico per il turismo e i beni culturali e ambientali',field:'Lingue, luoghi, accoglienza',question:'Come fai scoprire un luogo a chi non lo conosce?',color:'#d35400',photo:'romanico1',visual:'Lingue + territorio',subjects:['Discipline turistiche e aziendali','Diritto e legislazione turistica','Geografia turistica','Arte e territorio','Tre lingue straniere'],panels:[
      '<p>Progetti itinerari, racconti il patrimonio e prepari esperienze di accoglienza.</p><p>Conosci luoghi e culture attraverso le lingue.</p>',
      '<p>Università in ambito linguistico ed economico-giuridico, ITS Academy e servizi turistici.</p><p class="small-note">Accoglienza, marketing e promozione, tour operator, crociere e strutture ricettive. Alcune professioni richiedono ulteriori titoli o abilitazioni.</p>'
    ]},
    {id:'ssas',video:{src:'assets/video/ssas.mp4',poster:'assets/video/ssas-copertina.jpg',durata:'1:38',durataEstesa:'1 minuto e 38 secondi',sottotitoli:true},code:'SSAS',name:'Liceo professionale per i servizi per la sanità e l’assistenza sociale',field:'Persone, salute, comunità',question:'Come aiuti una persona a partecipare e stare meglio?',color:'#ef0b62',photo:'moRelazioni',visual:'Ascolto + metodo + cura',subjects:['Metodologie operative','Psicologia generale e applicata','Igiene e cultura medico-sanitaria','Scienze umane e sociali','Diritto, economia e tecnica amministrativa'],panels:[
      '<p>Osservi i bisogni, costruisci relazioni e progetti attività per il benessere e la partecipazione.</p><p>La cura si impara anche attraverso l’esperienza.</p>',
      '<p>Università e formazione in ambito sociale, educativo, psicologico, sanitario e della riabilitazione; servizi al cittadino, cooperative e strutture sociali.</p><p class="small-note">Il diploma non assegna automaticamente qualifiche come OSS, infermiere, educatore o assistente sociale.</p>'
    ]}
  ],
  // Un solo video, quello definitivo (Video 1 · «Il Mattei di Decimomannu, dal 1977», 1:39, voce Isabella, sottotitoli impressi).
  // I tre capitoli non sono clip separate: portano il video al momento giusto (start in secondi).
  chapters:[
    {year:'1977',title:'Le origini',copy:'Nasce a Decimomannu una sezione staccata del «Pietro Martini». Nel 1982/83 diventa l’istituto autonomo Enrico Mattei: dieci classi, un solo corso per ragionieri.',start:8.5,playLabel:'Guarda dalle origini',map:'<span>All’inizio</span><strong>Ragioneria</strong>'},
    {year:'1992–2018',title:'Gli indirizzi cambiano',copy:'Arrivano geometri e corso serale. Con la riforma del 2010 nascono AFM, SIA, Turismo e CAT; nel 2018 si aggiunge SSAS.',start:42.9,playLabel:'Guarda il cambiamento',map:'<span>Dalla ragioneria ai percorsi di oggi</span><strong>AFM · SIA · Turismo<br>CAT · SSAS</strong>'},
    {year:'Oggi',title:'La sede oggi',copy:'Una scuola legata al territorio, alle conoscenze, alle competenze e alla crescita delle persone.',start:72.9,playLabel:'Guarda la sede oggi',map:'<span>Una formazione che tiene insieme</span><strong>Cultura · Esperienza<br>Persone · Professioni</strong>'}
  ],
  demo:[
    {label:'Persone e benessere',detail:'Capire come si sentono le persone e che cosa può aiutarle nella vita di tutti i giorni.'},
    {label:'Spazi da immaginare',detail:'Disegnare una stanza o un edificio e capire come vengono realizzati.'},
    {label:'Soldi e scelte quotidiane',detail:'Capire come si usano i soldi e come si confrontano prezzi e spese.'},
    {label:'App e informazioni',detail:'Scoprire come funzionano app e programmi e come si usano le informazioni.'},
    {label:'Lingue e luoghi',detail:'Parlare altre lingue e raccontare luoghi attraverso parole e immagini.'}
  ]
};

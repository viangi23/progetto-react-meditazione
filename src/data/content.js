// Contenuti testuali del sito: separati dai componenti per tenere il codice pulito.

export const BENEFITS = [
  {
    id: 'stress',
    title: 'Meno stress',
    text: 'Pochi minuti di respiro consapevole aiutano il corpo a uscire dalla modalità "allarme" e abbassano la tensione accumulata.',
    icon: 'leaf',
  },
  {
    id: 'focus',
    title: 'Più concentrazione',
    text: 'Allenare l\'attenzione sul respiro è come fare esercizio per la mente: con il tempo diventa più facile restare sul compito.',
    icon: 'target',
  },
  {
    id: 'sleep',
    title: 'Sonno più sereno',
    text: 'Rallentare i pensieri prima di dormire rende più semplice addormentarsi e riposare meglio.',
    icon: 'moon',
  },
];

export const STEPS = [
  { id: 1, title: 'Scegli la durata', text: 'Imposta da 1 a 180 minuti. Se sei alle prime armi, bastano 5 minuti.' },
  { id: 2, title: 'Trova una posizione comoda', text: 'Siediti con la schiena dritta ma rilassata, le mani sulle gambe, gli occhi chiusi o lo sguardo basso.' },
  { id: 3, title: 'Segui il respiro', text: 'Avvia il timer e porta l\'attenzione sul respiro. Se la mente vaga, ritorna con gentilezza al respiro.' },
];

export const TECHNIQUES = [
  {
    id: 'respiro',
    title: 'Respiro consapevole',
    level: 'Principiante',
    minutes: 5,
    summary: 'La pratica base: osservare il respiro così com\'è, senza cambiarlo.',
    steps: [
      'Siediti comodo e chiudi gli occhi.',
      'Porta l\'attenzione alle narici o al movimento dell\'addome.',
      'Conta mentalmente da 1 a 10 a ogni espirazione, poi ricomincia.',
      'Quando ti accorgi di esserti distratto, torna al conteggio senza giudicarti.',
    ],
    illustration: 'lotus',
  },
  {
    id: 'body-scan',
    title: 'Scansione del corpo',
    level: 'Principiante',
    minutes: 10,
    summary: 'Percorrere il corpo con l\'attenzione per sciogliere le tensioni.',
    steps: [
      'Sdraiati o siediti e fai tre respiri profondi.',
      'Porta l\'attenzione ai piedi e nota ogni sensazione.',
      'Sali lentamente: gambe, bacino, addome, petto, braccia, collo, viso.',
      'Dove senti tensione, respira lì e lascia andare ad ogni espirazione.',
    ],
    illustration: 'mountain',
  },
  {
    id: 'camminata',
    title: 'Camminata meditativa',
    level: 'Intermedio',
    minutes: 15,
    summary: 'Trasformare il camminare in una pratica di presenza.',
    steps: [
      'Scegli un percorso breve, anche solo di dieci passi.',
      'Cammina lentamente sentendo il contatto del piede con il suolo.',
      'Coordina il passo con il respiro: inspira in due passi, espira in due.',
      'Alla fine del percorso fermati, respira, gira e ricomincia.',
    ],
    illustration: 'mountain',
  },
  {
    id: 'gratitudine',
    title: 'Meditazione della gratitudine',
    level: 'Intermedio',
    minutes: 10,
    summary: 'Coltivare un atteggiamento di apprezzamento per ciò che c\'è.',
    steps: [
      'Respira alcune volte finché ti senti stabile.',
      'Richiama alla mente una persona o una cosa per cui sei grato.',
      'Osserva cosa senti nel corpo: calore, leggerezza, sorriso.',
      'Ripeti con altre tre cose, anche piccole, della tua giornata.',
    ],
    illustration: 'lotus',
  },
];

export const FAQ = [
  {
    question: 'Per quanto tempo devo meditare?',
    answer: 'Meglio poco ma spesso: 5-10 minuti al giorno valgono più di un\'ora una volta al mese.',
  },
  {
    question: 'E se la mente continua a distrarsi?',
    answer: 'È normale e fa parte della pratica: ogni volta che ti accorgi di essere distratto e torni al respiro stai allenando l\'attenzione.',
  },
  {
    question: 'Serve stare in silenzio?',
    answer: 'Non necessariamente. Se ti aiuta, puoi usare un suono d\'ambiente come pioggia o vento dalla pagina del timer.',
  },
];

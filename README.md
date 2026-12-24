# Calma · Sito per la meditazione

Sito web per la meditazione realizzato in **React** come progetto del corso **React** del Master start2impact / Unimarconi.
Il cuore è un **timer programmabile** che l'utente può **avviare, fermare e riprendere**, accompagnato da una guida alle tecniche, suoni di sottofondo e un diario delle sessioni.

## 🔗 Prova l'applicazione online

**➡️ https://viangi23.github.io/progetto-react-meditazione/**

Repository: https://github.com/viangi23/progetto-react-meditazione

| Home | Timer | Guida |
|---|---|---|
| ![Home](docs/home.png) | ![Timer](docs/timer.png) | ![Guida](docs/guida.png) |

Versione mobile: [home](docs/mobile-home.png) · [timer](docs/mobile-timer.png)

## Requisiti del progetto e come sono stati soddisfatti

| Requisito | Come |
|---|---|
| Timer programmabile dall'utente | Durate rapide (5/10/15/20/30 min) **oppure** un valore libero da 1 a 180 minuti; se non è valido compare l'errore e "Inizia" resta bloccato |
| Il timer può essere fermato e riattivato | Pulsanti **Inizia · Pausa · Riprendi · Azzera**; in pausa il tempo si congela e si riparte da dove si era arrivati |
| Riferimenti alla meditazione (immagini, testo…) | Pagina **Guida** con 4 tecniche passo-passo, benefici, FAQ e illustrazioni SVG disegnate nel codice |
| UI e UX semplice e facile da usare | Poche azioni per pagina, cerchio di avanzamento, suoni opzionali, diario automatico |
| Struttura dell'app organizzata | Cartelle per componenti, pagine, hook, contesto, utilità, dati e stili (vedi sotto) |
| Design responsive | Layout fluido con menu mobile; testato da smartphone a desktop |
| **Bonus:** React Router, React Hooks, Context API | Tutti usati (dettagli sotto). *Axios non serve: il progetto non prevede API (`API: non necessario`)* |

## Funzionalità

- **Timer** con anello di avanzamento, titolo della scheda aggiornato con il tempo rimasto e rintocco di campana a fine sessione (anche meditando in silenzio).
- **La sessione continua se cambi pagina**: puoi leggere la Guida o il Diario mentre mediti; in alto compare il tempo rimasto, che con un clic riporta al timer.
- **Suoni di sottofondo** (silenzio, pioggia, vento) **generati con la Web Audio API**: nessun file audio da scaricare.
- **Diario** delle sessioni completate (salvato nel browser): sessioni, minuti totali e giorni di fila (corretti anche nei giorni del cambio dell'ora legale). I dati salvati non validi vengono scartati.
- **Guida**: ogni tecnica ha il pulsante "Prova con il timer" che apre il timer già impostato sulla durata consigliata (`/meditazione?min=10`).
- **Accessibilità**: link "Vai al contenuto" (sposta il focus senza cambiare pagina, anche con l'HashRouter), `aria-label`/`aria-live`, focus visibile, controlli da tastiera (un unico pulsante principale Inizia/Pausa/Riprendi che non perde il focus; dopo "Azzera" il focus torna lì; nella conferma di cancellazione del diario il focus va su "Annulla"), `prefers-reduced-motion` rispettato.

## Tecnologie

- **React 19** + **Vite**
- **React Router** (`HashRouter`, rotte annidate con `Outlet`, `NavLink`, `useSearchParams`)
- **React Hooks**: `useState`, `useEffect`, `useEffectEvent`, `useReducer`, `useRef`, `useMemo`, `useCallback` e **hook personalizzati** (`useTimer`, `useSessionStats`, `useAmbientSound`, `useScrollToTop`, `useDocumentTitle`)
- **Context API + `useReducer`**: `MeditationContext` per sessioni e preferenze condivise, `TimerContext` per il timer, che sta sopra le pagine e quindi non si azzera cambiando rotta
- **Vitest** + **React Testing Library** per i test, **ESLint** con le regole degli hook di React

### Scelte tecniche

- **Timer preciso:** non si decrementa un contatore a ogni secondo (i browser rallentano le schede in background e il conteggio andrebbe fuori tempo). Il reducer salva l'**istante di fine** e a ogni tick calcola quanto manca confrontandolo con l'ora attuale. Il tempo è corretto anche se la scheda "dorme".
- **Un dato, un solo proprietario:** la durata sta solo in `useTimer`, che espone `minutes` e `setMinutes` (azzera sempre il timer). Nessun componente ne tiene una copia da allineare con un effetto.
- **Logica separata dall'interfaccia:** `timerReducer` e `meditationReducer` sono funzioni pure (la data di una sessione arriva dentro l'azione), testate senza renderizzare nulla.
- **Si ridisegna solo ciò che cambia:** il timer scatta quattro volte al secondo, ma nella barra in alto lo legge solo `SessionPill`: menu e footer non si ridisegnano.
- **Suoni come dati:** rumore, filtro, frequenza e volume stanno in `data/sounds.js`; per aggiungere un suono basta un oggetto, senza toccare `audio.js`.
- **`HashRouter` e `base: './'`:** su GitHub Pages non si possono configurare le riscritture delle rotte; con l'hash ogni pagina funziona anche se ricaricata. Per questo il link "Vai al contenuto" non usa `#contenuto` (sarebbe letto come una rotta) ma sposta il focus via JavaScript.
- **Timer sopra le rotte:** se il timer vivesse nella pagina Timer, aprire la Guida durante una sessione la azzererebbe. `TimerProvider` lo tiene in vita per tutta l'app.
- **Contesto invece del prop drilling:** sessioni e preferenze sono disponibili a Home, Timer e Diario tramite `useMeditation()`.

## Struttura del progetto

```
progetto-react-meditazione/
├── index.html
├── public/favicon.svg
├── docs/                       # screenshot per il README
├── src/
│   ├── main.jsx                # avvio: Router + Provider
│   ├── App.jsx                 # mappa delle rotte
│   ├── routes.js               # percorsi delle pagine, usati da rotte, menu e link
│   ├── components/             # Layout, Header, SessionPill, Footer, TimerRing, DurationPicker, SoundPicker, Chip, SessionList, Illustration
│   ├── pages/                  # Home, Meditate, Guide, Journal, NotFound
│   ├── hooks/                  # useTimer, useSessionStats, useAmbientSound, useScrollToTop, useDocumentTitle
│   ├── context/                # MeditationContext (sessioni e preferenze), TimerContext (timer condiviso)
│   ├── utils/                  # time.js, stats.js, text.js, audio.js, storage.js (salvataggio e controllo dei dati)
│   ├── data/                   # content.js (testi), sounds.js (suoni), statusLabels.js (stati del timer)
│   └── styles/                 # base, layout, components, pages
├── tests/                      # test Vitest
├── eslint.config.js
├── vite.config.js
└── package.json
```

## Avvio in locale

Richiede **Node.js 22.22.2+** oppure **24.15+** (lo chiede jsdom, usato dai test).

```bash
npm install        # installa le dipendenze
npm run dev        # server di sviluppo → http://localhost:5173
npm run build      # build di produzione in dist/
npm run preview    # anteprima della build
npm test           # esegue i test
npm run lint       # controlla il codice con ESLint
```

## Test

`npm test` esegue **93 test automatici**:

- **Utilità:** formattazione del tempo, validazione dei minuti (1-180), singolare/plurale, statistiche e serie di giorni di fila (anche nel giorno del cambio dell'ora legale).
- **Timer:** reducer (start, tick, pausa, ripresa, reset, scadenza anche con scheda "addormentata") e hook con tempo simulato (conto alla rovescia, pausa senza scorrimento, `onComplete` una sola volta, `setMinutes` che azzera anche con gli stessi minuti).
- **Suoni:** ogni suono dell'elenco parte con i suoi valori; un suono nuovo funziona senza toccare `audio.js`.
- **Contesto e salvataggio:** aggiunta/cancellazione delle sessioni, reducer senza effetti collaterali, uso fuori dal Provider; lettura, scrittura e controllo dei dati salvati (corrotti, sessioni o preferenze non valide).
- **Layout:** durante una sessione menu e footer non si ridisegnano; il menu mobile si chiude cambiando pagina.
- **Pagine (integrazione):** navigazione, menu mobile, link dalla guida al timer, durata rapida e personalizzata, "Inizia" bloccato con un valore non valido, avvio/pausa/ripresa/azzeramento, focus da tastiera che resta sul pulsante quando il timer cambia stato, impostazioni bloccate durante la sessione, fine sessione che salva nel diario, titolo della scheda, sessione che continua cambiando pagina, link della guida che non tocca una sessione in corso ma azzera una sessione finita, scelta del suono, riepilogo della Home, "Vai al contenuto", diario con conferma di cancellazione (anche da tastiera) e sessioni salvate non valide.

## Pubblicazione

Il sito è pubblicato su **GitHub Pages**: il workflow `.github/workflows/deploy.yml` a ogni push su `main` esegue ESLint e i test, compila il progetto con `npm run build` (cartella `dist/`, percorsi relativi) e pubblica `dist/`. Va attivato una volta sola in *Settings → Pages → Build and deployment → Source: **GitHub Actions***. Con *Deploy from a branch* il sito non funzionerebbe, perché verrebbero pubblicati i sorgenti non compilati.

## Autore

**Andrea Viani** — progetto per il Master start2impact / Unimarconi.

> Calma è un progetto didattico: non sostituisce il parere di un medico o di uno psicologo.

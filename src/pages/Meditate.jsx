import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import DurationPicker from '../components/DurationPicker.jsx';
import SoundPicker from '../components/SoundPicker.jsx';
import TimerRing from '../components/TimerRing.jsx';
import { useMeditation } from '../context/MeditationContext.jsx';
import { useMeditationTimer } from '../context/TimerContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { TIMER_STATUS } from '../hooks/useTimer.js';
import { MINUTES_PARAM, ROUTES } from '../routes.js';
import { MAX_MINUTES, MIN_MINUTES, describeMinutes, formatTime, parseMinutes } from '../utils/time.js';

/**
 * Pagina del timer: l'utente imposta la durata, avvia, mette in pausa, riprende o azzera.
 * Può arrivare con una durata già scelta dalla guida (es. /meditazione?min=10).
 * Lo stato del timer sta in TimerContext: lasciando la pagina la sessione continua.
 */
export default function Meditate() {
  const { preferences, setPreferences } = useMeditation();
  const timer = useMeditationTimer();
  const { status, minutes, inSession } = timer;
  const [searchParams] = useSearchParams();
  const minutesFromLink = parseMinutes(searchParams.get(MINUTES_PARAM));

  // Durata suggerita dalla guida: azzera il timer (anche se i minuti sono gli stessi di prima), ma non
  // interrompe una sessione in corso e non diventa la preferenza dell'utente. `useEffectEvent` legge lo
  // stato aggiornato del timer senza far ripartire l'effetto: conta solo quando si apre il link.
  const applyMinutesFromLink = useEffectEvent((value) => {
    if (!inSession) timer.setMinutes(value);
  });
  useEffect(() => {
    if (minutesFromLink !== null) applyMinutesFromLink(minutesFromLink);
  }, [minutesFromLink]);

  // Testo del campo dei minuti SOLO finché non è valido (es. "200" o vuoto); altrimenti `null`
  // e il campo mostra la durata del timer. L'errore si ricava da qui e vale anche per "Inizia".
  const [invalidText, setInvalidText] = useState(null);
  const durationError = invalidText === null
    ? ''
    : `Inserisci un numero intero di minuti tra ${MIN_MINUTES} e ${MAX_MINUTES}.`;
  const durationInputRef = useRef(null);

  function changeMinutesText(text) {
    const parsed = parseMinutes(text);
    if (parsed === null) {
      setInvalidText(text);
    } else {
      chooseMinutes(parsed);
    }
  }

  function chooseMinutes(value) {
    setInvalidText(null);
    timer.chooseMinutes(value);
  }

  // Con una durata non valida il timer non parte: il focus va sul campo da correggere.
  const startBlocked = status === TIMER_STATUS.IDLE && durationError !== '';
  function start() {
    if (startBlocked) {
      durationInputRef.current?.focus();
    } else {
      timer.start();
    }
  }

  useDocumentTitle(status === TIMER_STATUS.RUNNING ? formatTime(timer.remainingSeconds) : 'Timer');

  // Un solo pulsante principale che cambia scritta e azione: resta lo stesso elemento,
  // così chi usa la tastiera non perde il focus quando il timer cambia stato.
  const primaryAction = {
    [TIMER_STATUS.IDLE]: { label: 'Inizia', onClick: start },
    [TIMER_STATUS.RUNNING]: { label: 'Pausa', onClick: timer.pause },
    [TIMER_STATUS.PAUSED]: { label: 'Riprendi', onClick: timer.resume },
    [TIMER_STATUS.FINISHED]: { label: 'Nuova sessione', onClick: timer.reset },
  }[status];

  const primaryRef = useRef(null);

  function resetTimer() {
    timer.reset();
    // "Azzera" sta per sparire: il focus passa al pulsante principale invece di tornare in cima alla pagina.
    primaryRef.current?.focus();
  }

  return (
    <section className="container page page--timer">
      <header className="page__header">
        <h1>Timer di meditazione</h1>
        <p className="lead">Scegli quanto vuoi meditare, premi Inizia e concentrati sul respiro.</p>
      </header>

      <div className="timer-layout">
        <div className="timer-panel">
          <TimerRing remainingSeconds={timer.remainingSeconds} progress={timer.progress} status={status} />

          <div className="controls">
            {/* `aria-disabled` e non `disabled`: il pulsante resta raggiungibile da tastiera e spiega perché è bloccato. */}
            <button
              ref={primaryRef}
              type="button"
              className="btn btn--primary btn--large"
              aria-disabled={startBlocked}
              aria-describedby={startBlocked ? 'durata-errore' : undefined}
              onClick={primaryAction.onClick}
            >
              {primaryAction.label}
            </button>
            {inSession && (
              <button type="button" className="btn btn--ghost" onClick={resetTimer}>Azzera</button>
            )}
          </div>

          {status === TIMER_STATUS.FINISHED && (
            <div className="notice notice--success" role="status">
              <strong>Ben fatto!</strong> Hai meditato per {describeMinutes(minutes)}.
              La sessione è stata salvata nel <Link to={ROUTES.journal}>diario</Link>.
            </div>
          )}
        </div>

        <div className="settings">
          <DurationPicker
            minutes={minutes}
            text={invalidText ?? String(minutes)}
            error={durationError}
            onPreset={chooseMinutes}
            onTextChange={changeMinutesText}
            inputRef={durationInputRef}
            disabled={inSession}
          />
          <SoundPicker value={preferences.sound} onChange={(sound) => setPreferences({ sound })} disabled={status === TIMER_STATUS.RUNNING} />
          {inSession && (
            <p className="field__hint">Per cambiare durata o suono metti in pausa e premi “Azzera”.</p>
          )}
          <p className="field__hint">
            Non sai da dove partire? Guarda le <Link to={ROUTES.guide}>tecniche guidate</Link>: il timer continua anche se cambi pagina.
          </p>
        </div>
      </div>
    </section>
  );
}

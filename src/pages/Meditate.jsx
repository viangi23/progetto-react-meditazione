import { useEffect, useEffectEvent, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import DurationPicker from '../components/DurationPicker.jsx';
import SoundPicker from '../components/SoundPicker.jsx';
import TimerRing from '../components/TimerRing.jsx';
import { useMeditation } from '../context/MeditationContext.jsx';
import { useMeditationTimer } from '../context/TimerContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { TIMER_STATUS } from '../hooks/useTimer.js';
import { describeMinutes, formatTime, parseMinutes } from '../utils/time.js';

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
  const minutesFromLink = parseMinutes(searchParams.get('min'));

  // Durata suggerita dalla guida: azzera il timer (anche se i minuti sono gli stessi di prima), ma non
  // interrompe una sessione in corso e non diventa la preferenza dell'utente. `useEffectEvent` legge lo
  // stato aggiornato del timer senza far ripartire l'effetto: conta solo quando si apre il link.
  const applyMinutesFromLink = useEffectEvent((value) => {
    if (!inSession) timer.setMinutes(value);
  });
  useEffect(() => {
    if (minutesFromLink !== null) applyMinutesFromLink(minutesFromLink);
  }, [minutesFromLink]);

  useDocumentTitle(status === TIMER_STATUS.RUNNING ? formatTime(timer.remainingSeconds) : 'Timer');

  // Un solo pulsante principale che cambia scritta e azione: resta lo stesso elemento,
  // così chi usa la tastiera non perde il focus quando il timer cambia stato.
  const primaryAction = {
    [TIMER_STATUS.IDLE]: { label: 'Inizia', onClick: timer.start },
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
            <button ref={primaryRef} type="button" className="btn btn--primary btn--large" onClick={primaryAction.onClick}>
              {primaryAction.label}
            </button>
            {inSession && (
              <button type="button" className="btn btn--ghost" onClick={resetTimer}>Azzera</button>
            )}
          </div>

          {status === TIMER_STATUS.FINISHED && (
            <div className="notice notice--success" role="status">
              <strong>Ben fatto!</strong> Hai meditato per {describeMinutes(minutes)}.
              La sessione è stata salvata nel <Link to="/diario">diario</Link>.
            </div>
          )}
        </div>

        <div className="settings">
          <DurationPicker minutes={minutes} onChange={timer.chooseMinutes} disabled={inSession} />
          <SoundPicker value={preferences.sound} onChange={(sound) => setPreferences({ sound })} disabled={status === TIMER_STATUS.RUNNING} />
          {inSession && (
            <p className="field__hint">Per cambiare durata o suono metti in pausa e premi “Azzera”.</p>
          )}
          <p className="field__hint">
            Non sai da dove partire? Guarda le <Link to="/guida">tecniche guidate</Link>: il timer continua anche se cambi pagina.
          </p>
        </div>
      </div>
    </section>
  );
}

import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import DurationPicker from '../components/DurationPicker.jsx';
import SoundPicker from '../components/SoundPicker.jsx';
import TimerRing from '../components/TimerRing.jsx';
import { useMeditation } from '../context/MeditationContext.jsx';
import { useAmbientSound } from '../hooks/useAmbientSound.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { TIMER_STATUS, useTimer } from '../hooks/useTimer.js';
import { playBell } from '../utils/audio.js';
import { describeMinutes, formatTime, parseMinutes } from '../utils/time.js';

/**
 * Pagina del timer: l'utente imposta la durata, avvia, mette in pausa, riprende o azzera.
 * Può arrivare con una durata già scelta dalla guida (es. /meditazione?min=10).
 */
export default function Meditate() {
  const { preferences, setPreferences, addSession } = useMeditation();
  const [searchParams] = useSearchParams();

  const [minutes, setMinutes] = useState(() => parseMinutes(searchParams.get('min')) ?? preferences.minutes);
  const [completedMinutes, setCompletedMinutes] = useState(null);

  const timer = useTimer(minutes, {
    onComplete: () => {
      addSession(minutes); // salva la sessione nel diario
      setCompletedMinutes(minutes);
      playBell();
    },
  });

  const { status } = timer;
  const isRunning = status === TIMER_STATUS.RUNNING;
  const canEditSettings = status === TIMER_STATUS.IDLE || status === TIMER_STATUS.FINISHED;

  useAmbientSound(preferences.sound, isRunning);
  useDocumentTitle(isRunning ? formatTime(timer.remainingSeconds) : 'Timer');

  function changeMinutes(value) {
    setMinutes(value);
    setCompletedMinutes(null);
    setPreferences({ minutes: value });
  }

  function startNewSession() {
    setCompletedMinutes(null);
    timer.reset();
  }

  // Un solo pulsante principale che cambia scritta e azione: resta lo stesso elemento,
  // così chi usa la tastiera non perde il focus quando il timer cambia stato.
  const primaryAction = {
    [TIMER_STATUS.IDLE]: { label: 'Inizia', onClick: timer.start },
    [TIMER_STATUS.RUNNING]: { label: 'Pausa', onClick: timer.pause },
    [TIMER_STATUS.PAUSED]: { label: 'Riprendi', onClick: timer.resume },
    [TIMER_STATUS.FINISHED]: { label: 'Nuova sessione', onClick: startNewSession },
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
            {(status === TIMER_STATUS.RUNNING || status === TIMER_STATUS.PAUSED) && (
              <button type="button" className="btn btn--ghost" onClick={resetTimer}>Azzera</button>
            )}
          </div>

          {completedMinutes !== null && (
            <div className="notice notice--success" role="status">
              <strong>Ben fatto!</strong> Hai meditato per {describeMinutes(completedMinutes)}.
              La sessione è stata salvata nel <Link to="/diario">diario</Link>.
            </div>
          )}
        </div>

        <div className="settings">
          <DurationPicker minutes={minutes} onChange={changeMinutes} disabled={!canEditSettings} />
          <SoundPicker value={preferences.sound} onChange={(sound) => setPreferences({ sound })} disabled={status === TIMER_STATUS.RUNNING} />
          {!canEditSettings && (
            <p className="field__hint">Per cambiare durata o suono metti in pausa e premi “Azzera”.</p>
          )}
          <p className="field__hint">Non sai da dove partire? Guarda le <Link to="/guida">tecniche guidate</Link>.</p>
        </div>
      </div>
    </section>
  );
}

import { createContext, useContext, useState } from 'react';
import { useAmbientSound } from '../hooks/useAmbientSound.js';
import { TIMER_STATUS, useTimer } from '../hooks/useTimer.js';
import { playBell, unlockAudio } from '../utils/audio.js';
import { useMeditation } from './MeditationContext.jsx';

const TimerContext = createContext(null);

/**
 * Il timer vive QUI, sopra le pagine, e non dentro la pagina Timer: così una sessione
 * continua anche se l'utente va a leggere la Guida o il Diario e poi torna.
 * Contiene anche il suono di sottofondo, che quindi non si interrompe cambiando pagina.
 */
export function TimerProvider({ children }) {
  const { preferences, setPreferences, addSession } = useMeditation();
  const [minutes, setMinutes] = useState(preferences.minutes);
  const [completedMinutes, setCompletedMinutes] = useState(null);

  const timer = useTimer(minutes, {
    onComplete: () => {
      addSession(minutes); // salva la sessione nel diario
      setCompletedMinutes(minutes);
      playBell();
    },
  });

  const { status } = timer;
  useAmbientSound(preferences.sound, status === TIMER_STATUS.RUNNING);

  /** Nuova durata. `remember: false` per le durate che arrivano da un link della guida. */
  function chooseMinutes(value, { remember = true } = {}) {
    setMinutes(value);
    setCompletedMinutes(null);
    if (remember) setPreferences({ minutes: value });
  }

  // Il valore cambia a ogni scatto del timer: lo leggono solo il Timer e la barra in alto.
  const value = {
    ...timer,
    // Il clic su "Inizia" è il momento giusto per sbloccare l'audio (Safari lo richiede):
    // così la campana di fine sessione suona anche se si medita in silenzio.
    start: () => {
      unlockAudio();
      timer.start();
    },
    startNewSession: () => {
      setCompletedMinutes(null);
      timer.reset();
    },
    minutes,
    chooseMinutes,
    completedMinutes,
    inSession: status === TIMER_STATUS.RUNNING || status === TIMER_STATUS.PAUSED,
    canEditSettings: status === TIMER_STATUS.IDLE || status === TIMER_STATUS.FINISHED,
  };

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

/** Hook per usare il timer condiviso; segnala l'errore se manca il Provider. */
export function useMeditationTimer() {
  const context = useContext(TimerContext);
  if (!context) throw new Error('useMeditationTimer va usato dentro <TimerProvider>');
  return context;
}

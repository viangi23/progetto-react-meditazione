import { createContext, useContext } from 'react';
import { useAmbientSound } from '../hooks/useAmbientSound.js';
import { TIMER_STATUS, useTimer } from '../hooks/useTimer.js';
import { playBell, unlockAudio } from '../utils/audio.js';
import { useMeditation } from './MeditationContext.jsx';

const TimerContext = createContext(null);

/**
 * Il timer vive QUI, sopra le pagine, e non dentro la pagina Timer: così una sessione
 * continua anche se l'utente va a leggere la Guida o il Diario e poi torna.
 * Contiene anche il suono di sottofondo, che quindi non si interrompe cambiando pagina.
 *
 * La durata appartiene a `useTimer`: qui non se ne tiene una copia. `preferences.minutes` è un
 * altro dato, l'ultima scelta salvata nel browser, e serve solo come durata di partenza.
 */
export function TimerProvider({ children }) {
  const { preferences, setPreferences, addSession } = useMeditation();
  const timer = useTimer(preferences.minutes, {
    onComplete: (minutes) => {
      addSession(minutes); // salva la sessione nel diario
      playBell();
    },
  });

  const { status, setMinutes } = timer;
  useAmbientSound(preferences.sound, status === TIMER_STATUS.RUNNING);

  // Il valore cambia a ogni scatto del timer: lo leggono solo il Timer e la barra in alto.
  const value = {
    ...timer,
    // Il clic su "Inizia" è il momento giusto per sbloccare l'audio (Safari lo richiede):
    // così la campana di fine sessione suona anche se si medita in silenzio.
    start: () => {
      unlockAudio();
      timer.start();
    },
    // Durata scelta dall'utente nella pagina: cambia il timer e viene ricordata per la prossima volta.
    chooseMinutes: (minutes) => {
      setMinutes(minutes);
      setPreferences({ minutes });
    },
    inSession: status === TIMER_STATUS.RUNNING || status === TIMER_STATUS.PAUSED,
  };

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

/** Hook per usare il timer condiviso; segnala l'errore se manca il Provider. */
export function useMeditationTimer() {
  const context = useContext(TimerContext);
  if (!context) throw new Error('useMeditationTimer va usato dentro <TimerProvider>');
  return context;
}

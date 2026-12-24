import { useCallback, useEffect, useEffectEvent, useReducer } from 'react';

export const TIMER_STATUS = {
  IDLE: 'idle', // pronto, mai avviato
  RUNNING: 'running',
  PAUSED: 'paused',
  FINISHED: 'finished',
};

const TICK_MS = 250;
const MINUTE_MS = 60 * 1000;

/**
 * Stato del timer. Non si "conta" un secondo alla volta (il browser rallenta i timer
 * delle schede in background e il conteggio andrebbe fuori tempo): si memorizza
 * l'ISTANTE di fine (`endAt`) e a ogni tick si calcola quanto manca confrontandolo con l'ora attuale.
 */
export function initTimer(durationMs) {
  return { status: TIMER_STATUS.IDLE, durationMs, remainingMs: durationMs, endAt: null };
}

export function timerReducer(state, action) {
  switch (action.type) {
    case 'start':
    case 'resume':
      if (state.status === TIMER_STATUS.RUNNING || state.remainingMs <= 0) return state;
      return { ...state, status: TIMER_STATUS.RUNNING, endAt: action.now + state.remainingMs };

    case 'tick': {
      if (state.status !== TIMER_STATUS.RUNNING) return state;
      const remainingMs = Math.max(0, state.endAt - action.now);
      return remainingMs === 0
        ? { ...state, status: TIMER_STATUS.FINISHED, remainingMs: 0, endAt: null }
        : { ...state, remainingMs };
    }

    case 'pause':
      if (state.status !== TIMER_STATUS.RUNNING) return state;
      return {
        ...state,
        status: TIMER_STATUS.PAUSED,
        remainingMs: Math.max(0, state.endAt - action.now), // congela il tempo rimasto
        endAt: null,
      };

    case 'reset':
      return initTimer(state.durationMs);

    case 'setDuration': // cambiare durata azzera il timer
      return initTimer(action.durationMs);

    default:
      return state;
  }
}

/**
 * Hook del timer di meditazione. È l'UNICO proprietario della durata: chi lo usa la legge
 * da `minutes` e la cambia con `setMinutes`, senza tenerne una copia.
 * @param {number} initialMinutes durata iniziale in minuti (come in `useState`, conta solo al primo render)
 * @param {{onComplete?: (minutes: number) => void}} options callback chiamata UNA volta a fine tempo
 */
export function useTimer(initialMinutes, { onComplete } = {}) {
  const [state, dispatch] = useReducer(timerReducer, initialMinutes * MINUTE_MS, initTimer);
  const minutes = state.durationMs / MINUTE_MS;

  // Chiama sempre l'ultima `onComplete` ricevuta, senza farne una dipendenza dell'effetto qui sotto.
  // Prima c'era un ref aggiornato durante il render, cosa che React vieta.
  const notifyComplete = useEffectEvent(() => onComplete?.(minutes));

  // Mentre è in corso, controlla l'ora a intervalli regolari.
  useEffect(() => {
    if (state.status !== TIMER_STATUS.RUNNING) return undefined;
    const id = setInterval(() => dispatch({ type: 'tick', now: Date.now() }), TICK_MS);
    return () => clearInterval(id);
  }, [state.status]);

  // Avvisa quando il tempo finisce.
  useEffect(() => {
    if (state.status === TIMER_STATUS.FINISHED) notifyComplete();
  }, [state.status]);

  const start = useCallback(() => dispatch({ type: 'start', now: Date.now() }), []);
  const pause = useCallback(() => dispatch({ type: 'pause', now: Date.now() }), []);
  const resume = useCallback(() => dispatch({ type: 'resume', now: Date.now() }), []);
  const reset = useCallback(() => dispatch({ type: 'reset' }), []);
  // Azzera SEMPRE il timer, anche se i minuti sono gli stessi di prima.
  const setMinutes = useCallback((value) => dispatch({ type: 'setDuration', durationMs: value * MINUTE_MS }), []);

  const remainingSeconds = Math.ceil(state.remainingMs / 1000);
  const progress = state.durationMs === 0 ? 0 : 1 - state.remainingMs / state.durationMs; // da 0 a 1

  return { status: state.status, minutes, remainingSeconds, progress, start, pause, resume, reset, setMinutes };
}

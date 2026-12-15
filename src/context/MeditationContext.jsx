import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { AMBIENT_SOUNDS } from '../utils/audio.js';
import { parseMinutes } from '../utils/time.js';

const STORAGE_KEY = 'calma:v1';
const DEFAULT_STATE = {
  sessions: [], // sessioni completate: { id, date (ISO), minutes }
  preferences: { minutes: 10, sound: 'none' }, // ultime scelte dell'utente
};

/** Logica dello stato condiviso: funzione pura, quindi facile da testare. */
export function meditationReducer(state, action) {
  switch (action.type) {
    case 'sessionAdded': {
      const date = action.date ?? new Date().toISOString();
      const session = { id: `${Date.parse(date)}-${state.sessions.length}`, date, minutes: action.minutes };
      return { ...state, sessions: [session, ...state.sessions] }; // le più recenti per prime
    }
    case 'sessionsCleared':
      return { ...state, sessions: [] };
    case 'preferencesChanged':
      return { ...state, preferences: { ...state.preferences, ...action.changes } };
    default:
      return state;
  }
}

/** Una sessione salvata è usabile solo se ha una data vera e una durata valida (1-180 minuti). */
function isValidSession(session) {
  return typeof session?.date === 'string'
    && !Number.isNaN(Date.parse(session.date))
    && parseMinutes(session.minutes) === session.minutes;
}

/**
 * Legge lo stato salvato. Il localStorage si può modificare a mano (o rovinare): ogni valore
 * viene controllato e quello non valido si scarta, invece di mostrare "NaN minuti" nel diario.
 */
function loadState() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (!saved || !Array.isArray(saved.sessions)) return DEFAULT_STATE;

    const sessions = saved.sessions
      .filter(isValidSession)
      .map(({ id, date, minutes }, index) => ({ id: typeof id === 'string' ? id : `${Date.parse(date)}-${index}`, date, minutes }));
    const sound = saved.preferences?.sound;
    const preferences = {
      minutes: parseMinutes(saved.preferences?.minutes) ?? DEFAULT_STATE.preferences.minutes,
      sound: AMBIENT_SOUNDS.some(({ id }) => id === sound) ? sound : DEFAULT_STATE.preferences.sound,
    };
    return { sessions, preferences };
  } catch {
    return DEFAULT_STATE;
  }
}

const MeditationContext = createContext(null);

/**
 * CONTEXT API: rende sessioni e preferenze disponibili a tutte le pagine
 * (timer, diario, home) senza passarle di componente in componente (prop drilling).
 */
export function MeditationProvider({ children }) {
  const [state, dispatch] = useReducer(meditationReducer, undefined, loadState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* salvataggio non disponibile: l'app funziona comunque */
    }
  }, [state]);

  const value = useMemo(
    () => ({
      sessions: state.sessions,
      preferences: state.preferences,
      addSession: (minutes, date) => dispatch({ type: 'sessionAdded', minutes, date }),
      clearSessions: () => dispatch({ type: 'sessionsCleared' }),
      setPreferences: (changes) => dispatch({ type: 'preferencesChanged', changes }),
    }),
    [state],
  );

  return <MeditationContext.Provider value={value}>{children}</MeditationContext.Provider>;
}

/** Hook per usare il contesto; segnala l'errore se manca il Provider. */
export function useMeditation() {
  const context = useContext(MeditationContext);
  if (!context) throw new Error('useMeditation va usato dentro <MeditationProvider>');
  return context;
}

import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';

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

/** Legge lo stato salvato; se manca o è corrotto riparte dai valori predefiniti. */
function loadState() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (!saved || !Array.isArray(saved.sessions)) return DEFAULT_STATE;
    return { sessions: saved.sessions, preferences: { ...DEFAULT_STATE.preferences, ...saved.preferences } };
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

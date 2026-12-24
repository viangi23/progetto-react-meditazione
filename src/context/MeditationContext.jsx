import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { loadState, saveState } from '../utils/storage.js';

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

const MeditationContext = createContext(null);

/**
 * CONTEXT API: rende sessioni e preferenze disponibili a tutte le pagine
 * (timer, diario, home) senza passarle di componente in componente (prop drilling).
 */
export function MeditationProvider({ children }) {
  const [state, dispatch] = useReducer(meditationReducer, undefined, loadState);

  useEffect(() => {
    saveState(state);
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

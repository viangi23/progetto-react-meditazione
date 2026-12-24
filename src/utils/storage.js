import { AMBIENT_SOUNDS } from '../data/sounds.js';
import { parseMinutes } from './time.js';

const STORAGE_KEY = 'calma:v1';

export const DEFAULT_STATE = {
  sessions: [], // sessioni completate: { id, date (ISO), minutes }
  preferences: { minutes: 10, sound: 'none' }, // ultime scelte dell'utente
};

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
export function loadState() {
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

/** Salva lo stato; se il browser non lo permette (es. navigazione privata) l'app funziona comunque. */
export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* salvataggio non disponibile */
  }
}

import { plural } from './text.js';

/** Durata minima e massima impostabile dall'utente (in minuti). */
export const MIN_MINUTES = 1;
export const MAX_MINUTES = 180;

/** Durate rapide proposte nella pagina del timer. */
export const PRESET_MINUTES = [5, 10, 15, 20, 30];

/** Formatta i secondi come "mm:ss" (oppure "h:mm:ss" oltre l'ora). */
export function formatTime(totalSeconds) {
  const safe = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

/**
 * Trasforma ciò che l'utente scrive in una durata valida in minuti.
 * Restituisce `null` se il valore non è un intero tra MIN_MINUTES e MAX_MINUTES.
 */
export function parseMinutes(value) {
  if (typeof value === 'string' && value.trim() === '') return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < MIN_MINUTES || n > MAX_MINUTES) return null;
  return n;
}

/** Descrive una durata in italiano: 1 → "1 minuto", 10 → "10 minuti". */
export function describeMinutes(minutes) {
  return `${minutes} ${plural(minutes, 'minuto', 'minuti')}`;
}

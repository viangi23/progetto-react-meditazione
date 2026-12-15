/** Chiave del giorno nel fuso orario locale, es. "2026-10-07". */
export function dayKey(date) {
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

/** Minuti totali meditati. */
export function totalMinutes(sessions) {
  return sessions.reduce((sum, session) => sum + session.minutes, 0);
}

/**
 * Il giorno prima, nel calendario locale. Non si tolgono 24 ore: il giorno del cambio
 * dell'ora legale dura 23 o 25 ore, e togliendo 24 ore si salterebbe un giorno.
 */
function previousDay(date) {
  const day = new Date(date);
  day.setDate(day.getDate() - 1);
  return day;
}

/**
 * Serie di giorni consecutivi con almeno una sessione, che termina oggi
 * (o ieri: la serie non si perde finché non passa un giorno intero senza meditare).
 */
export function calculateStreak(sessions, today = new Date()) {
  const days = new Set(sessions.map((session) => dayKey(session.date)));
  if (days.size === 0) return 0;

  let cursor = new Date(today);
  if (!days.has(dayKey(cursor))) {
    cursor = previousDay(cursor); // oggi non ancora: si parte da ieri
  }

  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor = previousDay(cursor);
  }
  return streak;
}

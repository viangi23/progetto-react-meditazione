const DAY_MS = 24 * 60 * 60 * 1000;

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
 * Serie di giorni consecutivi con almeno una sessione, che termina oggi
 * (o ieri: la serie non si perde finché non passa un giorno intero senza meditare).
 */
export function calculateStreak(sessions, today = new Date()) {
  const days = new Set(sessions.map((session) => dayKey(session.date)));
  if (days.size === 0) return 0;

  let cursor = new Date(today);
  if (!days.has(dayKey(cursor))) {
    cursor = new Date(cursor.getTime() - DAY_MS); // oggi non ancora: si parte da ieri
  }

  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor = new Date(cursor.getTime() - DAY_MS);
  }
  return streak;
}

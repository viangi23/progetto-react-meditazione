import { useMeditation } from '../context/MeditationContext.jsx';
import { calculateStreak, totalMinutes } from '../utils/stats.js';
import { plural } from '../utils/text.js';

/** Statistiche del diario, usate da Home e Diario: sessioni completate, minuti totali e giorni di fila. */
export function useSessionStats() {
  const { sessions } = useMeditation();
  const count = sessions.length;

  return {
    count,
    countLabel: plural(count, 'sessione', 'sessioni'),
    minutes: totalMinutes(sessions),
    streak: calculateStreak(sessions),
  };
}

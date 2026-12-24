import { TIMER_STATUS } from '../hooks/useTimer.js';

/** Come si chiama ogni stato del timer: usato sotto il tempo nella pagina e nella barra in alto. */
export const STATUS_LABELS = {
  [TIMER_STATUS.IDLE]: 'Pronto',
  [TIMER_STATUS.RUNNING]: 'In corso',
  [TIMER_STATUS.PAUSED]: 'In pausa',
  [TIMER_STATUS.FINISHED]: 'Sessione completata',
};

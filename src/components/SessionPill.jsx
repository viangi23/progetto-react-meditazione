import { NavLink, useLocation } from 'react-router-dom';
import { useMeditationTimer } from '../context/TimerContext.jsx';
import { TIMER_STATUS } from '../hooks/useTimer.js';
import { formatTime } from '../utils/time.js';

/**
 * Tempo rimasto della sessione in corso, con il link per tornare al timer (nella pagina del timer non serve).
 * È l'unico componente della barra che legge il timer: a ogni scatto si ridisegna solo lui, non menu e footer.
 */
export default function SessionPill() {
  const { status, inSession, remainingSeconds } = useMeditationTimer();
  const { pathname } = useLocation();
  if (!inSession || pathname === '/meditazione') return null;

  const label = status === TIMER_STATUS.PAUSED ? 'In pausa' : 'In corso';
  const time = formatTime(remainingSeconds);

  return (
    <NavLink
      to="/meditazione"
      className="session-pill"
      aria-label={`Sessione ${label.toLowerCase()}, ${time} rimanenti: torna al timer`}
    >
      <span aria-hidden="true">
        <span className="session-pill__label">{label} · </span>
        {time}
      </span>
    </NavLink>
  );
}

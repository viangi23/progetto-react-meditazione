import { NavLink, useLocation } from 'react-router-dom';
import { useMeditationTimer } from '../context/TimerContext.jsx';
import { STATUS_LABELS } from '../data/statusLabels.js';
import { ROUTES } from '../routes.js';
import { formatTime } from '../utils/time.js';

/**
 * Tempo rimasto della sessione in corso, con il link per tornare al timer (nella pagina del timer non serve).
 * È l'unico componente della barra che legge il timer: a ogni scatto si ridisegna solo lui, non menu e footer.
 */
export default function SessionPill() {
  const { status, inSession, remainingSeconds } = useMeditationTimer();
  const { pathname } = useLocation();
  if (!inSession || pathname === ROUTES.timer) return null;

  const label = STATUS_LABELS[status];
  const time = formatTime(remainingSeconds);

  return (
    <NavLink
      to={ROUTES.timer}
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

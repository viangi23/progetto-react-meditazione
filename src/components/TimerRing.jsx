import { STATUS_LABELS } from '../data/statusLabels.js';
import { formatTime } from '../utils/time.js';

const RADIUS = 110;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Timer circolare: il cerchio si riempie con il passare del tempo e al centro c'è il tempo rimasto. */
export default function TimerRing({ remainingSeconds, progress, status }) {
  const offset = CIRCUMFERENCE * (1 - progress);

  return (
    <div className={`timer-ring timer-ring--${status}`}>
      <svg viewBox="0 0 260 260" className="timer-ring__svg" aria-hidden="true">
        <circle className="timer-ring__track" cx="130" cy="130" r={RADIUS} />
        <circle
          className="timer-ring__progress"
          cx="130"
          cy="130"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          transform="rotate(-90 130 130)"
        />
      </svg>

      <div className="timer-ring__center">
        <span className="timer-ring__time" role="timer" aria-label="Tempo rimanente">
          {formatTime(remainingSeconds)}
        </span>
        <span className="timer-ring__status" aria-live="polite">{STATUS_LABELS[status]}</span>
      </div>
    </div>
  );
}

import { describeMinutes } from '../utils/time.js';

const dateFormatter = new Intl.DateTimeFormat('it-IT', {
  weekday: 'short',
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
});

/** Elenco delle sessioni completate, dalla più recente. */
export default function SessionList({ sessions }) {
  return (
    <ul className="session-list">
      {sessions.map((session) => (
        <li key={session.id} className="session-list__item">
          <span className="session-list__date">{dateFormatter.format(new Date(session.date))}</span>
          <span className="session-list__minutes">{describeMinutes(session.minutes)}</span>
        </li>
      ))}
    </ul>
  );
}

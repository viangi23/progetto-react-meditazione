import { useState } from 'react';
import { Link } from 'react-router-dom';
import SessionList from '../components/SessionList.jsx';
import { useMeditation } from '../context/MeditationContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { calculateStreak, totalMinutes } from '../utils/stats.js';

function Stat({ value, label }) {
  return (
    <div className="stat">
      <span className="stat__value">{value}</span>
      <span className="stat__label">{label}</span>
    </div>
  );
}

export default function Journal() {
  useDocumentTitle('Diario');
  const { sessions, clearSessions } = useMeditation();
  const [confirming, setConfirming] = useState(false);
  const minutes = totalMinutes(sessions);
  const streak = calculateStreak(sessions);

  return (
    <section className="container page">
      <header className="page__header">
        <h1>Il tuo diario</h1>
        <p className="lead">Le sessioni completate restano salvate nel tuo browser.</p>
      </header>

      {sessions.length === 0 ? (
        <div className="empty">
          <p>Non hai ancora completato nessuna sessione.</p>
          <Link to="/meditazione" className="btn btn--primary">Fai la prima sessione</Link>
        </div>
      ) : (
        <>
          <div className="stats">
            <Stat value={sessions.length} label={sessions.length === 1 ? 'sessione' : 'sessioni'} />
            <Stat value={minutes} label={minutes === 1 ? 'minuto totale' : 'minuti totali'} />
            <Stat value={streak} label={streak === 1 ? 'giorno di fila' : 'giorni di fila'} />
          </div>

          <SessionList sessions={sessions} />

          <div className="journal__actions">
            {confirming ? (
              <>
                <span>Vuoi cancellare tutta la cronologia?</span>
                <button type="button" className="btn btn--danger" onClick={() => { clearSessions(); setConfirming(false); }}>
                  Sì, cancella
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => setConfirming(false)}>Annulla</button>
              </>
            ) : (
              <button type="button" className="btn btn--ghost" onClick={() => setConfirming(true)}>Cancella cronologia</button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

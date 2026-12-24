import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SessionList from '../components/SessionList.jsx';
import { useMeditation } from '../context/MeditationContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useSessionStats } from '../hooks/useSessionStats.js';
import { ROUTES } from '../routes.js';
import { plural } from '../utils/text.js';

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
  const { count, countLabel, minutes, streak } = useSessionStats();

  // I pulsanti della conferma compaiono e spariscono: senza questo chi usa la tastiera
  // perderebbe il focus e ripartirebbe dall'inizio della pagina.
  const askRef = useRef(null);
  const cancelRef = useRef(null);
  const emptyRef = useRef(null);
  const focusNext = useRef(null);

  useEffect(() => {
    focusNext.current?.current?.focus();
    focusNext.current = null;
  });

  function ask() {
    setConfirming(true);
    focusNext.current = cancelRef; // "Annulla" è la scelta sicura
  }

  function cancel() {
    setConfirming(false);
    focusNext.current = askRef;
  }

  function clear() {
    clearSessions();
    setConfirming(false);
    focusNext.current = emptyRef;
  }

  return (
    <section className="container page">
      <header className="page__header">
        <h1>Il tuo diario</h1>
        <p className="lead">Le sessioni completate restano salvate nel tuo browser.</p>
      </header>

      {count === 0 ? (
        <div className="empty">
          <p ref={emptyRef} tabIndex={-1}>Non hai ancora completato nessuna sessione.</p>
          <Link to={ROUTES.timer} className="btn btn--primary">Fai la prima sessione</Link>
        </div>
      ) : (
        <>
          <div className="stats">
            <Stat value={count} label={countLabel} />
            <Stat value={minutes} label={plural(minutes, 'minuto totale', 'minuti totali')} />
            <Stat value={streak} label={plural(streak, 'giorno di fila', 'giorni di fila')} />
          </div>

          <SessionList sessions={sessions} />

          <div className="journal__actions">
            {confirming ? (
              <>
                <span>Vuoi cancellare tutta la cronologia?</span>
                <button type="button" className="btn btn--danger" onClick={clear}>Sì, cancella</button>
                <button ref={cancelRef} type="button" className="btn btn--ghost" onClick={cancel}>Annulla</button>
              </>
            ) : (
              <button ref={askRef} type="button" className="btn btn--ghost" onClick={ask}>Cancella cronologia</button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

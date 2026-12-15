import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useMeditationTimer } from '../context/TimerContext.jsx';
import { TIMER_STATUS } from '../hooks/useTimer.js';
import { formatTime } from '../utils/time.js';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/meditazione', label: 'Timer' },
  { to: '/guida', label: 'Guida' },
  { to: '/diario', label: 'Diario' },
];

/** Struttura comune a tutte le pagine: menu in alto, contenuto della rotta, footer. */
export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const mainRef = useRef(null);
  const timer = useMeditationTimer();
  const showSession = timer.inSession && pathname !== '/meditazione';
  const sessionLabel = timer.status === TIMER_STATUS.PAUSED ? 'In pausa' : 'In corso';

  // Il sito usa l'HashRouter: un normale link "#contenuto" cambierebbe la rotta e aprirebbe
  // la pagina "non trovata". Quindi il link non cambia l'indirizzo: sposta solo il focus.
  function skipToContent(event) {
    event.preventDefault();
    mainRef.current?.focus();
  }

  // A ogni cambio di pagina: chiude il menu mobile e torna in cima.
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo?.(0, 0);
  }, [pathname]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenuto" onClick={skipToContent}>Vai al contenuto</a>

      <header className="site-header">
        <div className="container site-header__inner">
          <NavLink to="/" className="brand" aria-label="Calma, vai alla home">
            <span className="brand__mark" aria-hidden="true">◐</span>
            Calma
          </NavLink>

          {showSession && (
            <NavLink
              to="/meditazione"
              className="session-pill"
              aria-label={`Sessione ${sessionLabel.toLowerCase()}, ${formatTime(timer.remainingSeconds)} rimanenti: torna al timer`}
            >
              <span aria-hidden="true">
                <span className="session-pill__label">{sessionLabel} · </span>
                {formatTime(timer.remainingSeconds)}
              </span>
            </NavLink>
          )}

          <button
            type="button"
            className="nav-toggle"
            aria-expanded={menuOpen}
            aria-controls="menu-principale"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? 'Chiudi' : 'Menu'}
          </button>

          <nav id="menu-principale" className={`nav ${menuOpen ? 'nav--open' : ''}`} aria-label="Menu principale">
            {LINKS.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav__link ${isActive ? 'nav__link--active' : ''}`}>
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main id="contenuto" className="site-main" ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container">
          <p>Calma è un progetto didattico: non sostituisce il parere di un medico o di uno psicologo.</p>
          <p>Progetto di Andrea Viani per il Master start2impact · Realizzato con React.</p>
        </div>
      </footer>
    </div>
  );
}

import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ROUTES } from '../routes.js';
import SessionPill from './SessionPill.jsx';

const LINKS = [
  { to: ROUTES.home, label: 'Home', end: true },
  { to: ROUTES.timer, label: 'Timer' },
  { to: ROUTES.guide, label: 'Guida' },
  { to: ROUTES.journal, label: 'Diario' },
];

/** Barra in alto: logo, sessione in corso e menu (su mobile si apre con un pulsante). */
export default function Header() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);

  // Cambiata pagina (anche con il tasto Indietro) il menu si chiude. Si fa durante il render e non in un
  // effetto, così il menu aperto non compare nemmeno per un istante nella pagina nuova.
  if (pathname !== menuPath) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <NavLink to={ROUTES.home} className="brand" aria-label="Calma, vai alla home">
          <span className="brand__mark" aria-hidden="true">◐</span>
          Calma
        </NavLink>

        <SessionPill />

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
  );
}

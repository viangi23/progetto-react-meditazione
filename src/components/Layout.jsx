import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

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

  // A ogni cambio di pagina: chiude il menu mobile e torna in cima.
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo?.(0, 0);
  }, [pathname]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenuto">Vai al contenuto</a>

      <header className="site-header">
        <div className="container site-header__inner">
          <NavLink to="/" className="brand" aria-label="Calma, vai alla home">
            <span className="brand__mark" aria-hidden="true">◐</span>
            Calma
          </NavLink>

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

      <main id="contenuto" className="site-main">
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

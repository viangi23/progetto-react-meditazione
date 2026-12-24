import { useRef } from 'react';
import { Outlet } from 'react-router-dom';
import { useScrollToTop } from '../hooks/useScrollToTop.js';
import Footer from './Footer.jsx';
import Header from './Header.jsx';

/** Struttura comune a tutte le pagine: barra in alto, contenuto della rotta, footer. */
export default function Layout() {
  const mainRef = useRef(null);
  useScrollToTop();

  // Il sito usa l'HashRouter: un normale link "#contenuto" cambierebbe la rotta e aprirebbe
  // la pagina "non trovata". Quindi il link non cambia l'indirizzo: sposta solo il focus.
  function skipToContent(event) {
    event.preventDefault();
    mainRef.current?.focus();
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenuto" onClick={skipToContent}>Vai al contenuto</a>
      <Header />
      <main id="contenuto" className="site-main" ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

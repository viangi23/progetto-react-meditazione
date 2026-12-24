import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { ROUTES } from '../routes.js';

export default function NotFound() {
  useDocumentTitle('Pagina non trovata');

  return (
    <section className="container page empty">
      <h1>Pagina non trovata</h1>
      <p>Questa pagina non esiste. Respira e torna alla home.</p>
      <Link to={ROUTES.home} className="btn btn--primary">Torna alla home</Link>
    </section>
  );
}

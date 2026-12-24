import { Link } from 'react-router-dom';
import Illustration from '../components/Illustration.jsx';
import { TECHNIQUES } from '../data/content.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { timerLink } from '../routes.js';
import { describeMinutes } from '../utils/time.js';

export default function Guide() {
  useDocumentTitle('Guida');

  return (
    <section className="container page">
      <header className="page__header">
        <h1>Guida alle tecniche</h1>
        <p className="lead">
          Quattro pratiche semplici da cui partire. Scegline una e avvia il timer con la durata consigliata.
        </p>
      </header>

      <div className="grid grid--2">
        {TECHNIQUES.map((technique) => (
          <article key={technique.id} className="card card--technique">
            <Illustration name={technique.illustration} className="card__art" />
            <div className="card__body">
              <p className="badge">{technique.level} · {describeMinutes(technique.minutes)}</p>
              <h2>{technique.title}</h2>
              <p>{technique.summary}</p>
              <ol className="technique-steps">
                {technique.steps.map((step) => <li key={step}>{step}</li>)}
              </ol>
              <Link className="btn btn--primary" to={timerLink(technique.minutes)}>
                Prova con il timer ({technique.minutes} min)
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

import { Link } from 'react-router-dom';
import Illustration from '../components/Illustration.jsx';
import { BENEFITS, FAQ, STEPS } from '../data/content.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useSessionStats } from '../hooks/useSessionStats.js';
import { ROUTES, timerLink } from '../routes.js';
import { plural } from '../utils/text.js';
import { describeMinutes } from '../utils/time.js';

const QUICK_START_MINUTES = 5; // usato sia nella scritta sia nel link, così non possono dire cose diverse

export default function Home() {
  useDocumentTitle('');
  const { count, countLabel, minutes, streak } = useSessionStats();

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__text">
            <p className="eyebrow">Meditazione per tutti</p>
            <h1>Respira. Rallenta.<br />Ritrova la calma.</h1>
            <p className="lead">
              Un timer semplice, qualche tecnica guidata e un diario per non perdere il filo.
              Bastano pochi minuti al giorno.
            </p>
            <div className="hero__actions">
              <Link to={ROUTES.timer} className="btn btn--primary">Inizia a meditare</Link>
              <Link to={ROUTES.guide} className="btn btn--ghost">Scopri le tecniche</Link>
            </div>
            {count > 0 && (
              <p className="hero__stats">
                Finora: <strong>{count}</strong> {countLabel},{' '}
                <strong>{minutes}</strong> {plural(minutes, 'minuto', 'minuti')}
                {streak > 1 && <> · serie di <strong>{streak}</strong> giorni 🔥</>}
              </p>
            )}
          </div>

          <div className="hero__art" aria-hidden="true">
            <div className="breathe">
              <div className="breathe__circle" />
              <div className="breathe__label breathe__label--in">Inspira</div>
              <div className="breathe__label breathe__label--out">Espira</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section container">
        <h2>Perché meditare</h2>
        <p className="section__intro">Non serve credere in nulla: basta provare e osservare cosa cambia.</p>
        <div className="grid grid--3">
          {BENEFITS.map(({ id, title, text, icon }) => (
            <article key={id} className="card">
              <Illustration name={icon} className="card__icon" />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section section--tinted">
        <div className="container">
          <h2>Come iniziare in tre passi</h2>
          <ol className="steps">
            {STEPS.map(({ id, title, text }) => (
              <li key={id} className="steps__item">
                <span className="steps__number" aria-hidden="true">{id}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section container split">
        <Illustration name="mountain" className="split__art" />
        <div>
          <h2>Domande frequenti</h2>
          {FAQ.map(({ question, answer }) => (
            <details key={question} className="faq">
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
          <Link to={timerLink(QUICK_START_MINUTES)} className="btn btn--primary">
            Prova ora un timer da {describeMinutes(QUICK_START_MINUTES)}
          </Link>
        </div>
      </section>
    </>
  );
}

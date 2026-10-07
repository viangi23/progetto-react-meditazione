/**
 * Illustrazioni e icone in SVG disegnate nel codice: niente file immagine da caricare,
 * si adattano al colore del tema e restano nitide a qualsiasi dimensione.
 */
export default function Illustration({ name, className = '' }) {
  const common = { className: `illustration ${className}`.trim(), role: 'img', xmlns: 'http://www.w3.org/2000/svg' };

  switch (name) {
    case 'lotus':
      return (
        <svg {...common} viewBox="0 0 200 160" aria-label="Fiore di loto">
          <ellipse cx="100" cy="140" rx="70" ry="10" fill="var(--c-water)" opacity=".5" />
          <path d="M100 30c18 24 24 46 0 86-24-40-18-62 0-86z" fill="var(--c-petal-1)" />
          <path d="M100 118c-34 0-62-18-72-52 36 0 62 16 72 52z" fill="var(--c-petal-2)" />
          <path d="M100 118c34 0 62-18 72-52-36 0-62 16-72 52z" fill="var(--c-petal-2)" />
          <path d="M100 118c-22 4-48-2-70-24 26-8 52-2 70 24z" fill="var(--c-petal-3)" />
          <path d="M100 118c22 4 48-2 70-24-26-8-52-2-70 24z" fill="var(--c-petal-3)" />
        </svg>
      );
    case 'mountain':
      return (
        <svg {...common} viewBox="0 0 200 160" aria-label="Montagne all'alba">
          <circle cx="140" cy="52" r="22" fill="var(--c-sun)" />
          <path d="M0 140L56 62l32 44 28-34 84 68z" fill="var(--c-petal-2)" />
          <path d="M0 150l70-52 40 32 40-30 50 50z" fill="var(--c-petal-3)" />
          <rect y="140" width="200" height="20" fill="var(--c-water)" opacity=".55" />
        </svg>
      );
    case 'leaf':
      return (
        <svg {...common} viewBox="0 0 48 48" aria-hidden="true">
          <path d="M10 38C8 20 20 8 40 8c0 20-10 32-26 32" fill="currentColor" opacity=".9" />
          <path d="M10 38C16 28 24 20 32 16" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'target':
      return (
        <svg {...common} viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" strokeWidth="4" />
          <circle cx="24" cy="24" r="8" fill="none" stroke="currentColor" strokeWidth="4" />
          <circle cx="24" cy="24" r="2.5" fill="currentColor" />
        </svg>
      );
    case 'moon':
      return (
        <svg {...common} viewBox="0 0 48 48" aria-hidden="true">
          <path d="M30 6a18 18 0 1 0 12 28A15 15 0 0 1 30 6z" fill="currentColor" />
        </svg>
      );
    default:
      return null;
  }
}

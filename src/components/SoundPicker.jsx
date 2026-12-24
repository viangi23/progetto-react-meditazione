import { AMBIENT_SOUNDS } from '../data/sounds.js';

/** Scelta del suono d'ambiente tra quelli elencati in `data/sounds.js`. */
export default function SoundPicker({ value, onChange, disabled }) {
  return (
    <fieldset className="picker" disabled={disabled}>
      <legend className="picker__legend">Suono di sottofondo</legend>
      <div className="chips" role="radiogroup" aria-label="Suono di sottofondo">
        {AMBIENT_SOUNDS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={id === value}
            className={`chip ${id === value ? 'chip--active' : ''}`}
            onClick={() => onChange(id)}
          >
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

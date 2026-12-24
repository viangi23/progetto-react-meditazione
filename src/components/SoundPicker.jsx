import Chip from './Chip.jsx';
import { AMBIENT_SOUNDS } from '../data/sounds.js';

/** Scelta del suono d'ambiente tra quelli elencati in `data/sounds.js`. */
export default function SoundPicker({ value, onChange, disabled }) {
  return (
    <fieldset className="picker" disabled={disabled}>
      <legend className="picker__legend">Suono di sottofondo</legend>
      <div className="chips" role="group" aria-label="Suono di sottofondo">
        {AMBIENT_SOUNDS.map(({ id, label }) => (
          <Chip key={id} active={id === value} onClick={() => onChange(id)}>
            {label}
          </Chip>
        ))}
      </div>
    </fieldset>
  );
}

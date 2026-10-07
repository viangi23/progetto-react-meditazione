import { useEffect, useState } from 'react';
import { MAX_MINUTES, MIN_MINUTES, PRESET_MINUTES, describeMinutes, parseMinutes } from '../utils/time.js';

/**
 * Scelta della durata: durate rapide + campo libero.
 * Il campo accetta solo interi tra 1 e 180 e mostra un messaggio chiaro se il valore non è valido.
 */
export default function DurationPicker({ minutes, onChange, disabled }) {
  const [custom, setCustom] = useState(String(minutes));
  const [error, setError] = useState('');

  // Se la durata cambia dall'esterno (es. preset o link dalla guida) aggiorna il campo.
  useEffect(() => {
    setCustom(String(minutes));
    setError('');
  }, [minutes]);

  function handleCustomChange(event) {
    const text = event.target.value;
    setCustom(text);

    const parsed = parseMinutes(text);
    if (parsed === null) {
      setError(`Inserisci un numero intero di minuti tra ${MIN_MINUTES} e ${MAX_MINUTES}.`);
    } else {
      setError('');
      onChange(parsed);
    }
  }

  return (
    <fieldset className="picker" disabled={disabled}>
      <legend className="picker__legend">Durata</legend>

      <div className="chips" role="group" aria-label="Durate rapide">
        {PRESET_MINUTES.map((preset) => (
          <button
            key={preset}
            type="button"
            className={`chip ${preset === minutes ? 'chip--active' : ''}`}
            aria-pressed={preset === minutes}
            onClick={() => onChange(preset)}
          >
            {preset} min
          </button>
        ))}
      </div>

      <label className="field">
        <span className="field__label">Oppure scegli tu (minuti)</span>
        <input
          className="field__input"
          type="number"
          inputMode="numeric"
          min={MIN_MINUTES}
          max={MAX_MINUTES}
          value={custom}
          onChange={handleCustomChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'durata-errore' : undefined}
        />
      </label>
      {error ? (
        <p id="durata-errore" className="field__error" role="alert">{error}</p>
      ) : (
        <p className="field__hint">Sessione di {describeMinutes(minutes)}.</p>
      )}
    </fieldset>
  );
}

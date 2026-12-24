import { MAX_MINUTES, MIN_MINUTES, PRESET_MINUTES, describeMinutes } from '../utils/time.js';

/**
 * Scelta della durata: durate rapide + campo libero.
 * Non ha uno stato suo: il testo scritto e l'errore arrivano dalla pagina, che con lo stesso
 * errore blocca il pulsante "Inizia".
 */
export default function DurationPicker({ minutes, text, error, onPreset, onTextChange, inputRef, disabled }) {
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
            onClick={() => onPreset(preset)}
          >
            {preset} min
          </button>
        ))}
      </div>

      <label className="field">
        <span className="field__label">Oppure scegli tu (minuti)</span>
        <input
          ref={inputRef}
          className="field__input"
          type="number"
          inputMode="numeric"
          min={MIN_MINUTES}
          max={MAX_MINUTES}
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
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

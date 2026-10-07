import { useEffect } from 'react';
import { startAmbientSound } from '../utils/audio.js';

/**
 * Suona il suono d'ambiente scelto finché `active` è vero; lo ferma (con dissolvenza)
 * in pausa, a fine sessione, al cambio di suono o quando la pagina viene chiusa.
 */
export function useAmbientSound(soundId, active) {
  useEffect(() => {
    if (!active || soundId === 'none') return undefined;
    const stop = startAmbientSound(soundId);
    return () => stop?.();
  }, [soundId, active]);
}

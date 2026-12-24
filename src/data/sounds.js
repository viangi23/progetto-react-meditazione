/**
 * Suoni di sottofondo. Per aggiungerne uno basta un oggetto in più: `audio.js` lo sa già suonare.
 *   noise      tipo di rumore: "white" (chiaro, frusciante) o "brown" (più grave e morbido)
 *   filter     "highpass" lascia passare i suoni acuti, "lowpass" quelli gravi
 *   frequency  frequenza di taglio del filtro, in Hz
 *   volume     da 0 a 1
 * Senza `noise` il suono è silenzio.
 */
export const AMBIENT_SOUNDS = [
  { id: 'none', label: 'Silenzio' },
  { id: 'rain', label: 'Pioggia', noise: 'white', filter: 'highpass', frequency: 1200, volume: 0.18 },
  { id: 'wind', label: 'Vento', noise: 'brown', filter: 'lowpass', frequency: 500, volume: 0.5 },
];

import { AMBIENT_SOUNDS } from '../data/sounds.js';

/**
 * Suoni generati con la Web Audio API: nessun file audio da scaricare.
 * Tutto è creato al clic dell'utente (i browser bloccano l'audio automatico).
 * Quali suoni esistono e come sono fatti lo dice `data/sounds.js`: qui non ci sono casi particolari.
 */

let sharedContext = null;

/** Contesto audio condiviso, creato solo se il browser lo supporta. */
function getContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!sharedContext) sharedContext = new AudioContextClass();
  if (sharedContext.state === 'suspended') sharedContext.resume?.();
  return sharedContext;
}

/**
 * Da chiamare dentro un clic. Safari (soprattutto su iPhone) fa partire l'audio solo se il
 * contesto audio nasce da un gesto dell'utente: senza questo la campana di fine sessione,
 * che suona dopo minuti, resterebbe muta quando si medita in silenzio.
 */
export function unlockAudio() {
  getContext();
}

/** Tipi di rumore: ognuno riempie `data` con i suoi campioni. */
const NOISE_GENERATORS = {
  white(data) {
    for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * 0.5;
  },
  brown(data) {
    let last = 0;
    for (let i = 0; i < data.length; i += 1) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.5;
    }
  },
};

function createNoiseBuffer(ctx, noise) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); // 2 secondi, ripetuti in loop
  NOISE_GENERATORS[noise](buffer.getChannelData(0));
  return buffer;
}

/** Avvia un suono d'ambiente in loop. Restituisce la funzione per fermarlo (o `null` se non c'è nulla da suonare). */
export function startAmbientSound(id) {
  const sound = AMBIENT_SOUNDS.find((item) => item.id === id);
  if (!sound?.noise) return null;
  const ctx = getContext();
  if (!ctx) return null;

  const source = ctx.createBufferSource();
  source.buffer = createNoiseBuffer(ctx, sound.noise);
  source.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = sound.filter;
  filter.frequency.value = sound.frequency;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(sound.volume, ctx.currentTime + 1.5); // dissolvenza in entrata

  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();

  return function stop() {
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6); // dissolvenza in uscita
    source.stop(now + 0.7);
  };
}

/** Rintocco di campana a fine sessione (due toni che si spengono lentamente). */
export function playBell() {
  const ctx = getContext();
  if (!ctx) return;

  [528, 792].forEach((frequency, index) => {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(index === 0 ? 0.35 : 0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 4);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + 4.2);
  });
}

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AMBIENT_SOUNDS } from '../src/data/sounds.js';

/** AudioContext finto: registra i nodi creati, così si può controllare come è stato costruito il suono. */
function stubAudioContext() {
  const nodes = {};
  const node = (extra) => ({ connect: (next) => next, ...extra });
  class FakeAudioContext {
    sampleRate = 100;
    currentTime = 0;
    state = 'running';
    destination = node();
    createBuffer = (_channels, length) => ({ data: new Float32Array(length), getChannelData() { return this.data; } });
    createBufferSource = () => (nodes.source = node({ start: vi.fn(), stop: vi.fn() }));
    createBiquadFilter = () => (nodes.filter = node({ frequency: {} }));
    createGain = () => (nodes.gain = node({
      gain: { value: 0.1, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), cancelScheduledValues: vi.fn() },
    }));
  }
  vi.stubGlobal('AudioContext', FakeAudioContext);
  return nodes;
}

describe('suoni di sottofondo', () => {
  let nodes;
  let startAmbientSound;

  beforeEach(async () => {
    nodes = stubAudioContext();
    vi.resetModules(); // audio.js tiene un solo AudioContext: ogni test riparte da capo
    ({ startAmbientSound } = await import('../src/utils/audio.js'));
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each(AMBIENT_SOUNDS.filter((sound) => sound.noise))('$label suona con i valori scritti nell\'elenco', (sound) => {
    const stop = startAmbientSound(sound.id);

    expect(nodes.filter.type).toBe(sound.filter);
    expect(nodes.filter.frequency.value).toBe(sound.frequency);
    expect(nodes.gain.gain.exponentialRampToValueAtTime).toHaveBeenCalledWith(sound.volume, expect.any(Number));
    expect(nodes.source.buffer.data.some((sample) => sample !== 0)).toBe(true);
    expect(nodes.source.start).toHaveBeenCalled();

    stop();
    expect(nodes.source.stop).toHaveBeenCalled();
  });

  it('un suono nuovo nell\'elenco si sente con i SUOI valori, senza toccare audio.js', async () => {
    const waves = { id: 'waves', label: 'Onde', noise: 'brown', filter: 'lowpass', frequency: 300, volume: 0.4 };
    const { AMBIENT_SOUNDS: list } = await import('../src/data/sounds.js');
    list.push(waves);

    startAmbientSound('waves');
    expect(nodes.filter).toMatchObject({ type: 'lowpass', frequency: { value: 300 } });
  });

  it('silenzio e suoni sconosciuti non fanno partire nulla', () => {
    expect(startAmbientSound('none')).toBeNull();
    expect(startAmbientSound('tuono')).toBeNull();
    expect(nodes.source).toBeUndefined();
  });
});

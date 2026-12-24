import { describe, it, expect, vi, afterEach } from 'vitest';
import { DEFAULT_STATE, loadState, saveState } from '../src/utils/storage.js';

const store = (value) => window.localStorage.setItem('calma:v1', typeof value === 'string' ? value : JSON.stringify(value));

describe('salvataggio nel browser', () => {
  afterEach(() => vi.restoreAllMocks());

  it('rilegge quello che ha salvato', () => {
    const state = { sessions: [{ id: 'a', date: '2026-10-07T08:00:00.000Z', minutes: 15 }], preferences: { minutes: 20, sound: 'rain' } };
    saveState(state);
    expect(loadState()).toEqual(state);
  });

  it.each([['nessun dato', null], ['dati corrotti', '{non è json'], ['forma sbagliata', { sessions: 'tante' }]])('%s: valori predefiniti', (_caso, saved) => {
    if (saved !== null) store(saved);
    expect(loadState()).toEqual(DEFAULT_STATE);
  });

  it('scarta le sessioni non valide e tiene le altre', () => {
    const valid = { id: 'a', date: '2026-10-07T08:00:00.000Z', minutes: 10 };
    store({ sessions: [valid, { id: 'b', date: 'boh', minutes: 5 }, { id: 'c', date: valid.date, minutes: 500 }, null], preferences: {} });
    expect(loadState().sessions).toEqual([valid]);
  });

  it('preferenze non valide: valori predefiniti', () => {
    store({ sessions: [], preferences: { minutes: 500, sound: 'tuono' } });
    expect(loadState().preferences).toEqual({ minutes: 10, sound: 'none' });
  });

  it('se il browser non permette di salvare non dà errori', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('QuotaExceededError'); });
    expect(() => saveState(DEFAULT_STATE)).not.toThrow();
  });
});

import { describe, it, expect } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { MeditationProvider, meditationReducer, useMeditation } from '../src/context/MeditationContext.jsx';

const empty = { sessions: [], preferences: { minutes: 10, sound: 'none' } };

describe('meditationReducer', () => {
  it('aggiunge una sessione in cima alla lista', () => {
    const first = meditationReducer(empty, { type: 'sessionAdded', minutes: 5, date: '2026-10-06T08:00:00.000Z' });
    const second = meditationReducer(first, { type: 'sessionAdded', minutes: 10, date: '2026-10-07T08:00:00.000Z' });

    expect(second.sessions.map((s) => s.minutes)).toEqual([10, 5]);
    expect(new Set(second.sessions.map((s) => s.id)).size).toBe(2); // id univoci
  });

  it('cancella tutte le sessioni ma mantiene le preferenze', () => {
    const state = { ...empty, sessions: [{ id: '1', date: 'x', minutes: 5 }], preferences: { minutes: 20, sound: 'rain' } };
    expect(meditationReducer(state, { type: 'sessionsCleared' })).toEqual({ sessions: [], preferences: { minutes: 20, sound: 'rain' } });
  });

  it('aggiorna solo le preferenze indicate', () => {
    const state = meditationReducer(empty, { type: 'preferencesChanged', changes: { sound: 'wind' } });
    expect(state.preferences).toEqual({ minutes: 10, sound: 'wind' });
  });

  it('ignora le azioni sconosciute', () => {
    expect(meditationReducer(empty, { type: 'boh' })).toBe(empty);
  });
});

describe('MeditationProvider', () => {
  const wrapper = ({ children }) => <MeditationProvider>{children}</MeditationProvider>;

  it('parte con i valori predefiniti', () => {
    const { result } = renderHook(() => useMeditation(), { wrapper });
    expect(result.current.sessions).toEqual([]);
    expect(result.current.preferences).toEqual({ minutes: 10, sound: 'none' });
  });

  it('salva e ripristina le sessioni dal browser', () => {
    const first = renderHook(() => useMeditation(), { wrapper });
    act(() => first.result.current.addSession(15));
    first.unmount();

    const second = renderHook(() => useMeditation(), { wrapper });
    expect(second.result.current.sessions).toHaveLength(1);
    expect(second.result.current.sessions[0].minutes).toBe(15);
  });

  it('se i dati salvati sono corrotti riparte dai valori predefiniti', () => {
    window.localStorage.setItem('calma:v1', '{non è json');
    const { result } = renderHook(() => useMeditation(), { wrapper });
    expect(result.current.sessions).toEqual([]);
  });

  it('preferenze salvate non valide tornano ai valori predefiniti', () => {
    window.localStorage.setItem('calma:v1', JSON.stringify({ sessions: [], preferences: { minutes: 500, sound: 'tuono' } }));
    const { result } = renderHook(() => useMeditation(), { wrapper });
    expect(result.current.preferences).toEqual({ minutes: 10, sound: 'none' });
  });

  it('useMeditation fuori dal Provider segnala l\'errore', () => {
    expect(() => renderHook(() => useMeditation())).toThrow(/MeditationProvider/);
  });
});

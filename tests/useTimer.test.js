import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { TIMER_STATUS, initTimer, timerReducer, useTimer } from '../src/hooks/useTimer.js';

describe('timerReducer (logica pura)', () => {
  const MIN = 60 * 1000;

  it('start: passa a "running" e calcola l\'istante di fine', () => {
    const state = timerReducer(initTimer(5 * MIN), { type: 'start', now: 1000 });
    expect(state).toMatchObject({ status: TIMER_STATUS.RUNNING, endAt: 1000 + 5 * MIN });
  });

  it('tick: aggiorna il tempo rimasto in base all\'ora attuale', () => {
    const running = timerReducer(initTimer(5 * MIN), { type: 'start', now: 0 });
    const state = timerReducer(running, { type: 'tick', now: 2 * MIN });
    expect(state.remainingMs).toBe(3 * MIN);
    expect(state.status).toBe(TIMER_STATUS.RUNNING);
  });

  it('tick: a tempo scaduto passa a "finished" e non va sotto zero', () => {
    const running = timerReducer(initTimer(MIN), { type: 'start', now: 0 });
    const state = timerReducer(running, { type: 'tick', now: 10 * MIN }); // anche con la scheda "addormentata"
    expect(state).toMatchObject({ status: TIMER_STATUS.FINISHED, remainingMs: 0 });
  });

  it('pause: congela il tempo rimasto', () => {
    const running = timerReducer(initTimer(5 * MIN), { type: 'start', now: 0 });
    const paused = timerReducer(running, { type: 'pause', now: 90 * 1000 });
    expect(paused).toMatchObject({ status: TIMER_STATUS.PAUSED, remainingMs: 5 * MIN - 90 * 1000, endAt: null });
    // un tick durante la pausa non cambia nulla
    expect(timerReducer(paused, { type: 'tick', now: 10 * MIN })).toBe(paused);
  });

  it('resume: riparte dal tempo rimasto, non dall\'inizio', () => {
    const paused = { status: TIMER_STATUS.PAUSED, durationMs: 5 * MIN, remainingMs: 3 * MIN, endAt: null };
    const state = timerReducer(paused, { type: 'resume', now: 100 });
    expect(state).toMatchObject({ status: TIMER_STATUS.RUNNING, endAt: 100 + 3 * MIN });
  });

  it('reset: torna alla durata completa', () => {
    const paused = { status: TIMER_STATUS.PAUSED, durationMs: 5 * MIN, remainingMs: 3 * MIN, endAt: null };
    expect(timerReducer(paused, { type: 'reset' })).toEqual(initTimer(5 * MIN));
  });

  it('setDuration: cambia durata e azzera', () => {
    expect(timerReducer(initTimer(5 * MIN), { type: 'setDuration', durationMs: 20 * MIN })).toEqual(initTimer(20 * MIN));
  });

  it('start non fa nulla se è già in corso', () => {
    const running = timerReducer(initTimer(MIN), { type: 'start', now: 0 });
    expect(timerReducer(running, { type: 'start', now: 5000 })).toBe(running);
  });
});

describe('useTimer (con tempo simulato)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('parte pronto con la durata scelta', () => {
    const { result } = renderHook(() => useTimer(10));
    expect(result.current).toMatchObject({ status: TIMER_STATUS.IDLE, remainingSeconds: 600, progress: 0 });
  });

  it('conta alla rovescia dopo start', () => {
    const { result } = renderHook(() => useTimer(10));
    act(() => result.current.start());
    act(() => { vi.advanceTimersByTime(30_000); });

    expect(result.current.status).toBe(TIMER_STATUS.RUNNING);
    expect(result.current.remainingSeconds).toBe(570);
    expect(result.current.progress).toBeCloseTo(0.05, 2);
  });

  it('pausa e riprendi: durante la pausa il tempo non scorre', () => {
    const { result } = renderHook(() => useTimer(10));
    act(() => result.current.start());
    act(() => { vi.advanceTimersByTime(60_000); });
    act(() => result.current.pause());

    act(() => { vi.advanceTimersByTime(5 * 60_000); }); // 5 minuti di pausa
    expect(result.current.status).toBe(TIMER_STATUS.PAUSED);
    expect(result.current.remainingSeconds).toBe(540);

    act(() => result.current.resume());
    act(() => { vi.advanceTimersByTime(40_000); });
    expect(result.current.remainingSeconds).toBe(500);
  });

  it('a fine tempo passa a "finished" e chiama onComplete una sola volta', () => {
    const onComplete = vi.fn();
    const { result } = renderHook(() => useTimer(1, { onComplete }));

    act(() => result.current.start());
    act(() => { vi.advanceTimersByTime(61_000); });

    expect(result.current.status).toBe(TIMER_STATUS.FINISHED);
    expect(result.current.remainingSeconds).toBe(0);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith(1); // i minuti della sessione

    act(() => { vi.advanceTimersByTime(10_000); });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('reset riporta il timer all\'inizio', () => {
    const { result } = renderHook(() => useTimer(5));
    act(() => result.current.start());
    act(() => { vi.advanceTimersByTime(20_000); });
    act(() => result.current.reset());

    expect(result.current).toMatchObject({ status: TIMER_STATUS.IDLE, remainingSeconds: 300 });
  });

  it('setMinutes cambia la durata e azzera il timer', () => {
    const { result } = renderHook(() => useTimer(5));
    act(() => result.current.start());
    act(() => result.current.setMinutes(20));

    expect(result.current).toMatchObject({ status: TIMER_STATUS.IDLE, minutes: 20, remainingSeconds: 1200 });
  });

  it('setMinutes azzera il timer anche se i minuti sono gli stessi', () => {
    const { result } = renderHook(() => useTimer(5));
    act(() => result.current.start());
    act(() => { vi.advanceTimersByTime(5 * 60_000); });
    expect(result.current.status).toBe(TIMER_STATUS.FINISHED);

    act(() => result.current.setMinutes(5));
    expect(result.current).toMatchObject({ status: TIMER_STATUS.IDLE, minutes: 5, remainingSeconds: 300 });
  });
});

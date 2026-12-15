import { afterEach, describe, it, expect } from 'vitest';
import { describeMinutes, formatTime, parseMinutes } from '../src/utils/time.js';
import { calculateStreak, dayKey, totalMinutes } from '../src/utils/stats.js';

describe('formatTime', () => {
  it.each([
    [0, '00:00'],
    [5, '00:05'],
    [65, '01:05'],
    [600, '10:00'],
    [3599, '59:59'],
    [3600, '1:00:00'],
    [3725, '1:02:05'],
  ])('%i secondi → %s', (seconds, expected) => {
    expect(formatTime(seconds)).toBe(expected);
  });

  it('non mostra mai tempi negativi', () => {
    expect(formatTime(-10)).toBe('00:00');
  });
});

describe('parseMinutes', () => {
  it.each([['5', 5], [10, 10], ['180', 180], [' 7 ', 7]])('accetta %s', (input, expected) => {
    expect(parseMinutes(input)).toBe(expected);
  });

  it.each([[''], ['   '], ['abc'], ['0'], ['181'], ['-5'], ['2.5'], [null], [undefined]])('rifiuta %s', (input) => {
    expect(parseMinutes(input)).toBeNull();
  });
});

describe('describeMinutes', () => {
  it('usa il singolare e il plurale', () => {
    expect(describeMinutes(1)).toBe('1 minuto');
    expect(describeMinutes(10)).toBe('10 minuti');
  });
});

describe('statistiche', () => {
  const at = (iso) => ({ date: new Date(iso).toISOString(), minutes: 10 });

  it('totalMinutes somma i minuti delle sessioni', () => {
    expect(totalMinutes([{ minutes: 5 }, { minutes: 10 }, { minutes: 15 }])).toBe(30);
    expect(totalMinutes([])).toBe(0);
  });

  it('dayKey usa il giorno locale', () => {
    expect(dayKey(new Date(2026, 9, 7, 23, 59))).toBe('2026-10-07');
  });

  describe('con il cambio dell\'ora legale', () => {
    const originalTz = process.env.TZ;
    afterEach(() => { process.env.TZ = originalTz; });

    it('calculateStreak non salta il giorno del cambio (29 marzo 2026, giorno di 23 ore)', () => {
      process.env.TZ = 'Europe/Rome';
      const sessions = [new Date(2026, 2, 28, 21), new Date(2026, 2, 29, 21), new Date(2026, 2, 30, 0, 10)]
        .map((date) => ({ date: date.toISOString(), minutes: 10 }));

      expect(calculateStreak(sessions, new Date(2026, 2, 30, 0, 30))).toBe(3);
    });
  });

  it('calculateStreak conta i giorni consecutivi che arrivano a oggi', () => {
    const today = new Date(2026, 9, 7, 12);
    const sessions = [at('2026-10-07T08:00:00'), at('2026-10-06T20:00:00'), at('2026-10-05T07:00:00'), at('2026-10-02T07:00:00')];
    expect(calculateStreak(sessions, today)).toBe(3);
  });

  it('la serie non si perde se oggi non hai ancora meditato (conta da ieri)', () => {
    const today = new Date(2026, 9, 7, 9);
    expect(calculateStreak([at('2026-10-06T20:00:00'), at('2026-10-05T07:00:00')], today)).toBe(2);
  });

  it('la serie si interrompe dopo un giorno intero senza meditare', () => {
    const today = new Date(2026, 9, 7, 9);
    expect(calculateStreak([at('2026-10-04T20:00:00'), at('2026-10-03T07:00:00')], today)).toBe(0);
  });

  it('più sessioni nello stesso giorno contano come un solo giorno', () => {
    const today = new Date(2026, 9, 7, 21);
    expect(calculateStreak([at('2026-10-07T08:00:00'), at('2026-10-07T20:00:00')], today)).toBe(1);
  });

  it('senza sessioni la serie è 0', () => {
    expect(calculateStreak([])).toBe(0);
  });
});

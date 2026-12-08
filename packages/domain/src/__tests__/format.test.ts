import { describe, expect, it } from 'vitest';

import {
  asPoint,
  currentMonth,
  distanceKm,
  formatDistance,
  formatHours,
  formatHoursPair,
  formatScore,
  formatWhen,
  parseHours,
  parseItalianDateTime,
  slug,
  uid,
} from '../format';
import { diary, seedBoard } from '../seed';
import { operazioni, rotte } from '../apiContract';
import { categories, categoryLabel } from '../labels';

describe('format', () => {
  it('formatta ore punteggio e distanza', () => {
    expect(formatHours(1)).toContain('ora');
    expect(formatHours(2)).toContain('ore');
    expect(formatHours(1.5)).toContain('1,5');
    expect(formatHoursPair(1, 2)).toContain('data');
    expect(formatHoursPair(2, 1.5)).toContain('ore date');
    expect(formatHoursPair(2, 1.5)).toContain('1,5 ore ricevute');
    expect(formatScore(4.5)).toBe('4,5');
    expect(formatScore(4)).toBe('4');
    expect(formatDistance(1.2)).toBe("1,2 km in linea d'aria");
    expect(asPoint({ lat: null, lng: 1 })).toBeNull();
    expect(asPoint({ lat: 1, lng: null })).toBeNull();
    expect(asPoint({ lat: 1, lng: 2 })).toEqual({ lat: 1, lng: 2 });
    expect(distanceKm({ lat: 44.34, lng: 11.07 }, { lat: 44.34, lng: 11.07 })).toBeCloseTo(0);
    expect(slug('Cà Bortolani')).toBe('ca-bortolani');
    expect(uid('x').startsWith('x-')).toBe(true);
    expect(currentMonth(new Date('2026-06-15T12:00:00Z'))).toBeGreaterThan(0);
    expect(parseHours('1,5')).toBe(1.5);
    expect(parseHours('2')).toBe(2);
    expect(parseHours('0')).toBeNull();
    expect(parseHours('25')).toBeNull();
    expect(parseHours('no')).toBeNull();
    expect(parseItalianDateTime('5/12/2026', '14:30')).toMatch(/2026/);
    expect(parseItalianDateTime('no', 'x')).toBeNull();
    expect(parseItalianDateTime('5/13/2026', '10:00')).toBeNull();
    expect(parseItalianDateTime('0/5/2026', '10:00')).toBeNull();
    expect(parseItalianDateTime('32/1/2026', '10:00')).toBeNull();
    expect(parseItalianDateTime('5/12/2026', '25:00')).toBeNull();
    expect(parseItalianDateTime('5/12/2026', '10:60')).toBeNull();
    expect(parseItalianDateTime('31/2/2026', '10:00')).toBeNull();
    expect(parseItalianDateTime('29/3/2026', '02:30')).toBeNull();
    expect(formatWhen('2026-12-05T12:00:00.000Z', false)).toMatch(/2026/);
    expect(formatWhen('2026-12-05T12:00:00.000Z', true)).toContain(',');
  });
});

describe('contratto e seme', () => {
  it('tiene health fuori dal catalogo client e il seme con enciclopedia', () => {
    expect(operazioni.creaSessione.path).toBe('/v1/session');
    expect(rotte['/introduzione'].scrive).toContain('aggiornaMe');
    expect(diary.length).toBe(12);
    expect(seedBoard().encyclopedia.length).toBe(12);
    expect(categories.every((item) => categoryLabel[item])).toBe(true);
  });
});

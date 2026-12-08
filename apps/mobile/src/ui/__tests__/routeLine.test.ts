import { describe, expect, it } from 'vitest';

import { lineFromGeometry } from '@/src/ui/routeLine';

describe('lineFromGeometry', () => {
  it('lascia [lat, lng] come nel contratto v1 e in Leaflet', () => {
    const geometry: [number, number][] = [
      [44.34, 11.07],
      [44.35, 11.08],
    ];
    expect(lineFromGeometry(geometry)).toEqual([
      [44.34, 11.07],
      [44.35, 11.08],
    ]);
    expect(lineFromGeometry(geometry)).not.toEqual([
      [11.07, 44.34],
      [11.08, 44.35],
    ]);
  });
});

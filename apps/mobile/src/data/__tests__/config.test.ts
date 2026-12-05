import { describe, expect, it } from 'vitest';

import { center, dataMode } from '../config';

describe('config', () => {
  it('senza URL resta locale', () => {
    expect(dataMode).toBe('locale');
    expect(center.name).toBe('Ca Bortolani');
  });
});

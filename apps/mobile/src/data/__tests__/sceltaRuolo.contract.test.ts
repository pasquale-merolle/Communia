import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const mobileRoot = path.resolve(__dirname, '../../..');

function read(rel: string) {
  return readFileSync(path.join(mobileRoot, rel), 'utf8');
}

describe('scelta ruolo', () => {
  it('senza ruolo il primario è disabilitato', () => {
    const screen = read('app/scelta-ruolo.tsx');
    const atom = read('src/ui/atoms/Button.tsx');
    const primaryStart = screen.indexOf('<Button');
    const primary = screen.slice(primaryStart, screen.indexOf('<Button', primaryStart + 1));

    expect(primary).toContain('Entra in');
    expect(primary).toContain('disabled={!role || saving}');
    expect(primary).not.toContain('label="Indietro"');

    expect(atom).toContain('disabled = false');
    expect(atom).toContain('disabled?: boolean');
    expect(atom).toContain('accessibilityState={{ disabled }}');
    expect(atom).toContain('disabled={disabled}');
    expect(atom).toContain("disabled ? 'opacity-40' : 'active:opacity-80'");
  });
});

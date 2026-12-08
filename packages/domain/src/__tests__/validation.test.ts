import { describe, expect, it } from 'vitest';

import { applyPatchPersona, toPersonaPubblica, toPersonaSessione } from '../people';
import { seedBoard } from '../seed';
import { composeShareText, webUrlPerInvito } from '../inviteText';
import type { Person } from '../types';
import {
  messaggi,
  normalizeInviteCode,
  validaIngresso,
  validaMemberKind,
  validaProfilo,
  validaPunto,
} from '../validation';

const person: Person = {
  id: 'p1',
  name: 'Marta',
  place: 'Savigno',
  lat: 44.3,
  lng: 11.0,
  about: 'Orto',
  photo: 'x',
  memberKind: 'persona',
  reputation: 5,
  feedbackCount: 1,
  hoursGiven: 2,
  hoursReceived: 1,
  joined: '2026-01-01T00:00:00.000Z',
  introSeen: false,
  inviteCode: 'old',
  example: false,
};

describe('validaIngresso', () => {
  it('accetta nome paese e due righe', () => {
    expect(validaIngresso({ name: 'Pa', place: 'Bo', about: 'ai' })).toEqual({ ok: true });
  });
  it('rifiuta i campi corti', () => {
    expect(validaIngresso({ name: 'P', place: 'Bo', about: 'ai' }).ok).toBe(false);
    expect(validaIngresso({ name: 'Pa', place: 'B', about: 'ai' }).ok).toBe(false);
    expect(validaIngresso({ name: 'Pa', place: 'Bo', about: 'a' })).toEqual({
      ok: false,
      reason: messaggi.aboutJoin,
    });
  });
});

describe('validaProfilo', () => {
  it('usa il testo del profilo', () => {
    expect(validaProfilo({ place: 'B', about: 'due' })).toEqual({
      ok: false,
      reason: messaggi.paese,
    });
    expect(validaProfilo({ place: 'Bo', about: 'd' })).toEqual({
      ok: false,
      reason: messaggi.aboutProfilo,
    });
    expect(validaProfilo({ place: 'Bo', about: 'ok' })).toEqual({ ok: true });
  });
});

describe('validaPunto', () => {
  it('accetta entrambi null o entrambi numeri', () => {
    expect(validaPunto(null, null).ok).toBe(true);
    expect(validaPunto(undefined, undefined).ok).toBe(true);
    expect(validaPunto(44, 11).ok).toBe(true);
    expect(validaPunto(44, null).ok).toBe(false);
    expect(validaPunto(null, 11).ok).toBe(false);
    expect(validaPunto(100, 0).ok).toBe(false);
    expect(validaPunto(0, 181).ok).toBe(false);
    expect(validaPunto(Number.NaN, 0).ok).toBe(false);
    expect(validaPunto(0, Number.NaN).ok).toBe(false);
  });
});

describe('validaMemberKind', () => {
  it('accetta il vuoto e i quattro tipi, rifiuta il resto', () => {
    expect(validaMemberKind(undefined)).toEqual({ ok: true });
    expect(validaMemberKind('gruppo')).toEqual({ ok: true });
    expect(validaMemberKind('bot')).toEqual({ ok: false, reason: messaggi.paese });
  });
});

describe('normalizeInviteCode', () => {
  it('trim e minuscolo', () => {
    expect(normalizeInviteCode('  AbC ')).toBe('abc');
  });
});

describe('persona', () => {
  it('toglie introSeen e i campi privati dal pubblico', () => {
    const pub = toPersonaPubblica(person);
    expect('introSeen' in pub).toBe(false);
    expect(toPersonaSessione(person).introSeen).toBe(false);
  });
  it('ignora introSeen false e toglie la foto vuota', () => {
    const next = applyPatchPersona(person, { introSeen: false, photo: '  ' });
    expect(next.introSeen).toBe(false);
    expect(next.photo).toBe('');
    expect(applyPatchPersona(person, { introSeen: true }).introSeen).toBe(true);
  });
  it('applica luogo, testo, coordinate e tipo', () => {
    const next = applyPatchPersona(person, {
      place: '  Bazzano ',
      about: ' pane ',
      lat: null,
      lng: 11.2,
      memberKind: 'impresa',
    });
    expect(next.place).toBe('Bazzano');
    expect(next.about).toBe('pane');
    expect(next.lat).toBeNull();
    expect(next.lng).toBe(11.2);
    expect(next.memberKind).toBe('impresa');
  });
  it('la foto non cambia introSeen; il seme è già visto', () => {
    expect(applyPatchPersona(person, { photo: 'y' }).introSeen).toBe(false);
    expect(seedBoard().people.every((item) => item.introSeen)).toBe(true);
  });
  it('il seme ha i quattro tipi di membro', () => {
    const kinds = new Set(seedBoard().people.map((item) => item.memberKind));
    expect([...kinds].sort()).toEqual(['associazione', 'gruppo', 'impresa', 'persona']);
  });
});

describe('invito testo', () => {
  it('compone url e testo', () => {
    const url = webUrlPerInvito('https://app.example/', 'k7n2-w9qm');
    expect(url).toBe('https://app.example/onboarding?codice=k7n2-w9qm');
    const text = composeShareText({ code: 'k7n2-w9qm', webUrl: url, inviterName: 'Pasquale' });
    expect(text).toContain('Ti invita Pasquale');
    expect(text).toContain('k7n2-w9qm');
    expect(composeShareText({ code: 'aa', webUrl: url })).toContain('Ti invito in Communia');
  });
});

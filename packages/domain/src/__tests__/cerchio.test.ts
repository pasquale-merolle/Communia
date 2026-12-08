import { describe, expect, it } from 'vitest';

import {
  calcolaReputazioneDopoFeedback,
  confermareScambio,
  messaggiScambio,
  movimentoOrePerPersona,
  normalizzaScambio,
  proporreScambio,
  ritirareScambio,
} from '../scambi';
import type { Exchange, Notice, Person } from '../types';

const self: Person = {
  id: 'a',
  name: 'Ada',
  place: 'Bo',
  lat: null,
  lng: null,
  about: 'x',
  photo: '',
  memberKind: 'persona',
  reputation: 4,
  feedbackCount: 2,
  hoursGiven: 0,
  hoursReceived: 0,
  joined: '2026-01-01',
  introSeen: true,
  inviteCode: '',
  example: false,
};

const other: Person = {
  ...self,
  id: 'b',
  name: 'Beppe',
  reputation: 3,
  feedbackCount: 1,
};

function exchange(partial: Partial<Exchange> & Pick<Exchange, 'id'>): Exchange {
  return normalizzaScambio({
    id: partial.id,
    at: partial.at ?? '2026-01-01T00:00:00.000Z',
    kind: partial.kind ?? 'dono',
    summary: partial.summary ?? 'Tre righe di racconto',
    participantIds: partial.participantIds ?? ['a', 'b'],
    hours: partial.hours ?? null,
    giverId: partial.giverId ?? null,
    status: partial.status ?? 'confermato',
    noticeId: partial.noticeId ?? null,
    proposedBy: partial.proposedBy ?? partial.participantIds?.[0] ?? 'a',
    score: partial.score ?? 3,
  });
}

describe('cerchio', () => {
  it('ricalcola la reputazione come nello store', () => {
    const next = calcolaReputazioneDopoFeedback(3, 1, 5);
    expect(next.feedbackCount).toBe(2);
    expect(next.reputation).toBe(4);
  });

  it('blocca conferma e ritiro sul ruolo sbagliato', () => {
    const attesa = exchange({
      id: 'x1',
      status: 'attesa',
      proposedBy: 'a',
      score: 5,
    });
    expect(confermareScambio({ people: [self, other], notices: [] }, attesa, 'a').ok).toBe(false);
    expect(confermareScambio({ people: [self, other], notices: [] }, attesa, 'a')).toEqual({
      ok: false,
      reason: messaggiScambio.nonConfermareProprio,
    });
    expect(ritirareScambio(attesa, 'b', 'Beppe')).toEqual({
      ok: false,
      reason: messaggiScambio.soloProponenteRitira,
    });
    const confermato = exchange({ id: 'x2', status: 'confermato', proposedBy: 'a' });
    expect(confermareScambio({ people: [self, other], notices: [] }, confermato, 'b').ok).toBe(false);
    expect(ritirareScambio(confermato, 'a', 'Ada').ok).toBe(false);
  });

  it('un dono non muove le ore', () => {
    expect(movimentoOrePerPersona('a', ['a', 'b'], null, null, 'dono')).toEqual({
      hoursGiven: 0,
      hoursReceived: 0,
    });
    const attesa = exchange({
      id: 'x3',
      kind: 'dono',
      status: 'attesa',
      proposedBy: 'a',
      score: 4,
    });
    const esito = confermareScambio({ people: [self, other], notices: [] }, attesa, 'b');
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.people.find((p) => p.id === 'a')?.hoursGiven).toBe(0);
    expect(esito.people.find((p) => p.id === 'b')?.hoursReceived).toBe(0);
  });

  it('la banca muove le ore solo alla conferma', () => {
    const attesa = exchange({
      id: 'x4',
      kind: 'banca',
      hours: 2,
      giverId: 'a',
      status: 'attesa',
      proposedBy: 'a',
      score: 5,
    });
    const proposta = proporreScambio(
      { people: [self, other], notices: [], exchanges: [] },
      {
        selfId: 'a',
        otherId: 'b',
        kind: 'banca',
        summary: 'Due ore di legna',
        score: 5,
        hours: '2',
        giver: 'io',
      },
      { exchangeId: 'nuovo', at: '2026-02-01T00:00:00.000Z' },
    );
    expect(proposta.ok).toBe(true);

    const esito = confermareScambio({ people: [self, other], notices: [] }, attesa, 'b');
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.people.find((p) => p.id === 'a')?.hoursGiven).toBe(2);
    expect(esito.people.find((p) => p.id === 'b')?.hoursReceived).toBe(2);
  });

  it('rifiuta un secondo attesa sullo stesso annuncio', () => {
    const notice: Notice = {
      id: 'n1',
      authorId: 'a',
      intent: 'offro',
      kind: 'dono',
      category: 'cibo',
      title: 'T',
      body: 'B',
      at: '2026-01-01',
      status: 'aperto',
    };
    const pending = exchange({
      id: 'x5',
      status: 'attesa',
      noticeId: 'n1',
      proposedBy: 'a',
      score: 4,
    });
    const second = proporreScambio(
      { people: [self, other], notices: [notice], exchanges: [pending] },
      {
        selfId: 'a',
        otherId: 'b',
        kind: 'dono',
        summary: 'Altro racconto',
        score: 5,
        hours: '',
        giver: 'io',
        noticeId: 'n1',
      },
      { exchangeId: 'x6', at: '2026-02-01' },
    );
    expect(second).toEqual({ ok: false, reason: messaggiScambio.attesaSuAnnuncio });
  });

  it('valida annuncio chiuso e autore', () => {
    const notice: Notice = {
      id: 'n1',
      authorId: 'a',
      intent: 'offro',
      kind: 'dono',
      category: 'cibo',
      title: 'T',
      body: 'B',
      at: '2026-01-01',
      status: 'chiuso',
    };
    const chiuso = proporreScambio(
      { people: [self, other], notices: [notice], exchanges: [] },
      {
        selfId: 'a',
        otherId: 'b',
        kind: 'dono',
        summary: 'Racconto',
        score: 4,
        hours: '',
        giver: 'io',
        noticeId: 'n1',
      },
      { exchangeId: 'x', at: '2026-02-01' },
    );
    expect(chiuso).toEqual({ ok: false, reason: messaggiScambio.annuncioChiuso });

    const aperto = { ...notice, status: 'aperto' as const };
    const nonAutore = proporreScambio(
      { people: [self, other], notices: [aperto], exchanges: [] },
      {
        selfId: 'b',
        otherId: 'a',
        kind: 'dono',
        summary: 'Racconto',
        score: 4,
        hours: '',
        giver: 'io',
        noticeId: 'n1',
      },
      { exchangeId: 'x', at: '2026-02-01' },
    );
    expect(nonAutore).toEqual({ ok: false, reason: messaggiScambio.soloAutore });
  });

  it('non muove ore né reputazione del terzo non partecipante', () => {
    const carla: Person = { ...self, id: 'c', name: 'Carla', reputation: 5, feedbackCount: 3 };
    const attesa = exchange({
      id: 'x8',
      kind: 'banca',
      hours: 2,
      giverId: 'a',
      status: 'attesa',
      proposedBy: 'a',
      score: 4,
    });
    const esito = confermareScambio({ people: [self, other, carla], notices: [] }, attesa, 'b');
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    const terza = esito.people.find((p) => p.id === 'c');
    expect(terza).toEqual(carla);
  });

  it('chiude l’annuncio alla conferma', () => {
    const notice: Notice = {
      id: 'n2',
      authorId: 'a',
      intent: 'offro',
      kind: 'banca',
      category: 'lavoro',
      title: 'Legna',
      body: 'B',
      at: '2026-01-01',
      status: 'aperto',
    };
    const attesa = exchange({
      id: 'x7',
      kind: 'dono',
      status: 'attesa',
      noticeId: 'n2',
      proposedBy: 'a',
      score: 5,
    });
    const esito = confermareScambio({ people: [self, other], notices: [notice] }, attesa, 'b');
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.notices.find((n) => n.id === 'n2')?.status).toBe('chiuso');
  });

  it('normalizza scambi senza status', () => {
    const legacy = normalizzaScambio({
      id: 'old',
      at: '2020-01-01',
      kind: 'scambio',
      summary: 'Già fatto',
      participantIds: ['a', 'b'],
      hours: null,
      giverId: null,
    });
    expect(legacy.status).toBe('confermato');
    expect(legacy.noticeId).toBeNull();
    expect(legacy.proposedBy).toBe('a');
  });
});
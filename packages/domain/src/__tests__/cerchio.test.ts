import { describe, expect, it } from 'vitest';

import {
  calcolaReputazioneDopoFeedback,
  confermareScambio,
  corpoAvvisoRitiro,
  messaggiScambio,
  movimentoOrePerPersona,
  normalizzaAnnuncio,
  normalizzaScambio,
  proporreScambio,
  ritirareScambio,
} from '../scambi';
import type { Exchange, MembroScambio, Notice } from '../types';

const self: MembroScambio = {
  id: 'a',
  name: 'Ada',
  reputation: 4,
  feedbackCount: 2,
  hoursGiven: 0,
  hoursReceived: 0,
};

const other: MembroScambio = {
  ...self,
  id: 'b',
  name: 'Beppe',
  reputation: 3,
  feedbackCount: 1,
};

const communityId = 'ca-bortolani';

function exchange(partial: Partial<Exchange> & Pick<Exchange, 'id'>): Exchange {
  return normalizzaScambio({
    id: partial.id,
    communityId: partial.communityId ?? communityId,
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
      { exchangeId: 'nuovo', at: '2026-02-01T00:00:00.000Z', communityId },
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
      communityId,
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
      { exchangeId: 'x6', at: '2026-02-01', communityId },
    );
    expect(second).toEqual({ ok: false, reason: messaggiScambio.attesaSuAnnuncio });
  });

  it('valida annuncio chiuso e autore', () => {
    const notice: Notice = {
      id: 'n1',
      communityId,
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
      { exchangeId: 'x', at: '2026-02-01', communityId },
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
      { exchangeId: 'x', at: '2026-02-01', communityId },
    );
    expect(nonAutore).toEqual({ ok: false, reason: messaggiScambio.soloAutore });
  });

  it('non muove ore né reputazione del terzo non partecipante', () => {
    const carla: MembroScambio = { ...self, id: 'c', name: 'Carla', reputation: 5, feedbackCount: 3 };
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

  it('ignora scambi confermati o su altri annunci nel controllo attesa', () => {
    const notice: Notice = {
      id: 'n3',
      communityId,
      authorId: 'a',
      intent: 'offro',
      kind: 'dono',
      category: 'cibo',
      title: 'T',
      body: 'B',
      at: '2026-01-01',
      status: 'aperto',
    };
    const altroAnnuncio = exchange({
      id: 'x11',
      status: 'attesa',
      noticeId: 'altro',
      proposedBy: 'a',
      score: 4,
    });
    const giaConfermato = exchange({
      id: 'x12',
      status: 'confermato',
      noticeId: 'n3',
      proposedBy: 'a',
      score: 4,
    });
    const ok = proporreScambio(
      { people: [self, other], notices: [notice], exchanges: [altroAnnuncio, giaConfermato] },
      {
        selfId: 'a',
        otherId: 'b',
        kind: 'dono',
        summary: 'Nuova proposta',
        score: 5,
        hours: '',
        giver: 'io',
        noticeId: 'n3',
      },
      { exchangeId: 'x13', at: '2026-02-01', communityId },
    );
    expect(ok.ok).toBe(true);
  });

  it('chiude l’annuncio alla conferma', () => {
    const notice: Notice = {
      id: 'n2',
      communityId,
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
    const altro: Notice = {
      id: 'n-altro',
      communityId,
      authorId: 'b',
      intent: 'cerco',
      kind: 'dono',
      category: 'cibo',
      title: 'Altro',
      body: 'B',
      at: '2026-01-01',
      status: 'aperto',
    };
    const esito = confermareScambio({ people: [self, other], notices: [notice, altro] }, attesa, 'b');
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.notices.find((n) => n.id === 'n2')?.status).toBe('chiuso');
    expect(esito.notices.find((n) => n.id === 'n-altro')?.status).toBe('aperto');
  });

  it('normalizza scambi senza status', () => {
    const legacy = normalizzaScambio({
      id: 'old',
      communityId,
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

    const senzaPartecipanti = normalizzaScambio({
      id: 'vuoto',
      communityId,
      at: '2020-01-01',
      kind: 'dono',
      summary: 'Già fatto',
      participantIds: [] as unknown as [string, string],
      hours: null,
      giverId: null,
    });
    expect(senzaPartecipanti.proposedBy).toBe('');
  });

  it('tratta annunci senza stato come aperti', () => {
    const legacy = normalizzaAnnuncio({
      id: 'n-legacy',
      communityId,
      authorId: 'a',
      intent: 'offro',
      kind: 'dono',
      category: 'cibo',
      title: 'T',
      body: 'B',
      at: '2026-01-01',
    } as Notice);
    expect(legacy.status).toBe('aperto');

    const attesaSenzaNoticeId = exchange({
      id: 'x14',
      status: 'attesa',
      noticeId: null,
      proposedBy: 'a',
      score: 4,
    });
    const notice: Notice = {
      id: 'n4',
      communityId,
      authorId: 'a',
      intent: 'offro',
      kind: 'dono',
      category: 'cibo',
      title: 'T',
      body: 'B',
      at: '2026-01-01',
      status: 'aperto',
    };
    const ok = proporreScambio(
      { people: [self, other], notices: [notice], exchanges: [attesaSenzaNoticeId] },
      {
        selfId: 'a',
        otherId: 'b',
        kind: 'dono',
        summary: 'Ancora valido',
        score: 4,
        hours: '',
        giver: 'io',
        noticeId: 'n4',
      },
      { exchangeId: 'x15', at: '2026-02-01', communityId },
    );
    expect(ok.ok).toBe(true);
  });

  it('valida racconto, feedback, ore e datore sulla banca', () => {
    const ctx = { people: [self, other], notices: [], exchanges: [] as Exchange[] };
    const base = {
      selfId: 'a',
      otherId: 'b',
      kind: 'dono' as const,
      summary: 'Tre righe di racconto',
      score: 4,
      hours: '',
      giver: 'io' as const,
    };

    expect(proporreScambio(ctx, { ...base, summary: 'ab' }, { exchangeId: 'x', at: '2026-02-01', communityId })).toEqual({
      ok: false,
      reason: messaggiScambio.racconto,
    });
    expect(proporreScambio(ctx, { ...base, score: 0 }, { exchangeId: 'x', at: '2026-02-01', communityId })).toEqual({
      ok: false,
      reason: messaggiScambio.feedback,
    });
    expect(
      proporreScambio(
        ctx,
        {
          selfId: 'a',
          otherId: 'b',
          kind: 'banca',
          summary: 'Tre righe di racconto',
          score: 4,
          hours: 'non-numeriche',
          giver: 'io',
        },
        { exchangeId: 'x', at: '2026-02-01', communityId },
      ),
    ).toEqual({ ok: false, reason: messaggiScambio.ore });

    const conAltra = proporreScambio(
      ctx,
      {
        selfId: 'a',
        otherId: 'b',
        kind: 'banca',
        summary: 'Tre righe di racconto',
        score: 4,
        hours: '2',
        giver: 'altra',
      },
      { exchangeId: 'banca-altra', at: '2026-03-01', communityId },
    );
    expect(conAltra.ok).toBe(true);
    if (!conAltra.ok) return;
    expect(conAltra.exchange.giverId).toBe('b');
  });

  it('rifiuta proposta verso sé stessi, persona assente o annuncio inesistente', () => {
    const base = {
      selfId: 'a',
      otherId: 'b',
      kind: 'dono' as const,
      summary: 'Tre righe di racconto',
      score: 4,
      hours: '',
      giver: 'io' as const,
    };
    const ctx = { people: [self, other], notices: [], exchanges: [] as Exchange[] };

    expect(proporreScambio(ctx, { ...base, otherId: 'a' }, { exchangeId: 'x', at: '2026-02-01', communityId })).toEqual({
      ok: false,
      reason: messaggiScambio.altraPersona,
    });
    expect(proporreScambio(ctx, { ...base, otherId: 'inesistente' }, { exchangeId: 'x', at: '2026-02-01', communityId })).toEqual({
      ok: false,
      reason: messaggiScambio.altraPersona,
    });
    expect(proporreScambio(ctx, { ...base, selfId: 'fantasma' }, { exchangeId: 'x', at: '2026-02-01', communityId })).toEqual({
      ok: false,
      reason: messaggiScambio.altraPersona,
    });

    expect(
      proporreScambio(
        ctx,
        { ...base, noticeId: 'annuncio-mai-esistito' },
        { exchangeId: 'x', at: '2026-02-01', communityId },
      ),
    ).toEqual({ ok: false, reason: messaggiScambio.soloAutore });
  });

  it('rifiuta conferma da terza persona o partecipante assente dal contesto', () => {
    const attesa = exchange({
      id: 'x9',
      status: 'attesa',
      proposedBy: 'a',
      score: 4,
    });
    const terza = confermareScambio({ people: [self, other], notices: [] }, attesa, 'c');
    expect(terza).toEqual({ ok: false, reason: messaggiScambio.giaConfermato });

    const senzaProponente = confermareScambio({ people: [other], notices: [] }, attesa, 'b');
    expect(senzaProponente).toEqual({ ok: false, reason: messaggiScambio.giaConfermato });

    const senzaConfermatore = confermareScambio({ people: [self], notices: [] }, attesa, 'b');
    expect(senzaConfermatore).toEqual({ ok: false, reason: messaggiScambio.giaConfermato });
  });

  it('ritira con avviso all’altra persona, da entrambi gli indici dei partecipanti', () => {
    expect(corpoAvvisoRitiro('Ada')).toBe('Ada ha ritirato la proposta di scambio.');

    const propostaDaA = exchange({
      id: 'r1',
      status: 'attesa',
      proposedBy: 'a',
      participantIds: ['a', 'b'],
      score: 3,
    });
    expect(ritirareScambio(propostaDaA, 'a', 'Ada')).toEqual({
      ok: true,
      exchangeId: 'r1',
      avviso: {
        userId: 'b',
        body: 'Ada ha ritirato la proposta di scambio.',
        href: '/bacheca',
      },
    });

    const propostaDaB = exchange({
      id: 'r2',
      status: 'attesa',
      proposedBy: 'b',
      participantIds: ['a', 'b'],
      score: 3,
    });
    expect(ritirareScambio(propostaDaB, 'b', 'Beppe')).toEqual({
      ok: true,
      exchangeId: 'r2',
      avviso: {
        userId: 'a',
        body: 'Beppe ha ritirato la proposta di scambio.',
        href: '/bacheca',
      },
    });

    const ordineInvertito = exchange({
      id: 'r3',
      status: 'attesa',
      proposedBy: 'b',
      participantIds: ['b', 'a'],
      score: 3,
    });
    expect(ritirareScambio(ordineInvertito, 'b', 'Beppe')).toEqual({
      ok: true,
      exchangeId: 'r3',
      avviso: {
        userId: 'a',
        body: 'Beppe ha ritirato la proposta di scambio.',
        href: '/bacheca',
      },
    });
  });

  it('muove le ore del ricevente quando il datore è l’altra persona', () => {
    const attesa = exchange({
      id: 'x10',
      kind: 'banca',
      hours: 1.5,
      giverId: 'b',
      status: 'attesa',
      proposedBy: 'a',
      score: 5,
    });
    const esito = confermareScambio({ people: [self, other], notices: [] }, attesa, 'b');
    expect(esito.ok).toBe(true);
    if (!esito.ok) return;
    expect(esito.people.find((p) => p.id === 'a')?.hoursReceived).toBe(1.5);
    expect(esito.people.find((p) => p.id === 'b')?.hoursGiven).toBe(1.5);
  });
});
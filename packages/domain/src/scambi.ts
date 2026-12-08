import { parseHours } from './format';
import type { Exchange, ExchangeStatus, Kind, MembroScambio, Notice, NoticeStatus } from './types';

export const messaggiScambio = {
  altraPersona: 'Scegli l’altra persona.',
  racconto: 'Scrivi che cosa è successo.',
  feedback: 'Scegli un feedback da 1 a 5.',
  ore: 'Scrivi le ore, per esempio 2 o 1,5.',
  attesaSuAnnuncio: 'Questo annuncio ha già una proposta in attesa.',
  annuncioChiuso: 'Questo annuncio è già chiuso.',
  soloAutore: 'Solo chi ha messo l’annuncio può chiuderlo.',
  nonConfermareProprio: 'Non puoi confermare uno scambio che hai proposto tu.',
  giaConfermato: 'Questo scambio è già confermato.',
  soloProponenteRitira: 'Solo chi ha proposto può ritirare.',
  scambioNonTrovato: 'Questo scambio non c’è.',
} as const;

export type AvvisoScambio = {
  userId: string;
  body: string;
  href: '/scambio-concluso' | '/bacheca';
};

export function corpoAvvisoProposta(nomeProponente: string): string {
  return `${nomeProponente} ti chiede di confermare uno scambio.`;
}

export function corpoAvvisoConferma(nomeConfermatore: string): string {
  return `${nomeConfermatore} ha confermato lo scambio.`;
}

export function corpoAvvisoRitiro(nomeProponente: string): string {
  return `${nomeProponente} ha ritirato la proposta di scambio.`;
}

export function normalizzaStatoAnnuncio(status: NoticeStatus | null | undefined): NoticeStatus {
  return status ?? 'aperto';
}

export function normalizzaStatoScambio(status: ExchangeStatus | null | undefined): ExchangeStatus {
  return status ?? 'confermato';
}

export function normalizzaAnnuncio(notice: Notice): Notice {
  return { ...notice, status: normalizzaStatoAnnuncio(notice.status) };
}

/** Dati senza i campi nuovi restano scambi già confermati. */
export function normalizzaScambio(
  exchange: Omit<Exchange, 'status' | 'noticeId' | 'proposedBy' | 'score'> & {
    status?: ExchangeStatus;
    noticeId?: string | null;
    proposedBy?: string;
    score?: number;
  },
): Exchange {
  const status = normalizzaStatoScambio(exchange.status);
  const noticeId = exchange.noticeId ?? null;
  const proposedBy =
    exchange.proposedBy ?? exchange.participantIds[0] ?? '';
  const score = exchange.score ?? 3;
  return {
    ...exchange,
    status,
    noticeId,
    proposedBy,
    score,
  };
}

export function calcolaReputazioneDopoFeedback(
  reputation: number,
  feedbackCount: number,
  score: number,
): { reputation: number; feedbackCount: number } {
  const nextCount = feedbackCount + 1;
  const nextReputation =
    Math.round((((reputation * feedbackCount + score) / nextCount) * 100)) / 100;
  return { reputation: nextReputation, feedbackCount: nextCount };
}

export type MovimentoOre = { hoursGiven: number; hoursReceived: number };

export function movimentoOrePerPersona(
  personId: string,
  participantIds: readonly [string, string],
  giverId: string | null,
  hours: number | null,
  kind: Kind,
): MovimentoOre {
  if (kind !== 'banca' || giverId == null || hours == null) {
    return { hoursGiven: 0, hoursReceived: 0 };
  }
  if (!participantIds.includes(personId)) {
    return { hoursGiven: 0, hoursReceived: 0 };
  }
  if (personId === giverId) return { hoursGiven: hours, hoursReceived: 0 };
  return { hoursGiven: 0, hoursReceived: hours };
}

export type InputPropostaScambio = {
  selfId: string;
  otherId: string;
  kind: Kind;
  summary: string;
  score: number;
  hours: string;
  giver: 'io' | 'altra';
  noticeId?: string | null;
};

export type EsitoProposta =
  | { ok: false; reason: string }
  | { ok: true; exchange: Exchange; avviso: AvvisoScambio };

export function proporreScambio(
  ctx: { people: MembroScambio[]; notices: Notice[]; exchanges: Exchange[] },
  input: InputPropostaScambio,
  ids: { exchangeId: string; at: string; communityId: string },
): EsitoProposta {
  const self = ctx.people.find((person) => person.id === input.selfId);
  const other = ctx.people.find((person) => person.id === input.otherId);
  if (!self || !other || self.id === other.id) {
    return { ok: false, reason: messaggiScambio.altraPersona };
  }
  const summary = input.summary.trim();
  if (summary.length < 3) return { ok: false, reason: messaggiScambio.racconto };
  if (input.score < 1 || input.score > 5) return { ok: false, reason: messaggiScambio.feedback };

  let hours: number | null = null;
  if (input.kind === 'banca') {
    hours = parseHours(input.hours);
    if (hours == null) return { ok: false, reason: messaggiScambio.ore };
  }

  const noticeId = input.noticeId ?? null;
  if (noticeId) {
    const notice = ctx.notices.find((item) => item.id === noticeId);
    if (!notice) {
      return { ok: false, reason: messaggiScambio.soloAutore };
    }
    const stato = normalizzaStatoAnnuncio(notice.status);
    if (stato === 'chiuso') return { ok: false, reason: messaggiScambio.annuncioChiuso };
    if (notice.authorId !== self.id) return { ok: false, reason: messaggiScambio.soloAutore };
    const attesa = ctx.exchanges.some(
      (item) =>
        normalizzaStatoScambio(item.status) === 'attesa' &&
        (item.noticeId ?? null) === noticeId,
    );
    if (attesa) return { ok: false, reason: messaggiScambio.attesaSuAnnuncio };
  }

  const giverId = input.kind === 'banca' ? (input.giver === 'io' ? self.id : other.id) : null;
  const communityId = noticeId
    ? (ctx.notices.find((item) => item.id === noticeId)?.communityId ?? ids.communityId)
    : ids.communityId;
  const exchange: Exchange = {
    id: ids.exchangeId,
    communityId,
    at: ids.at,
    kind: input.kind,
    summary,
    participantIds: [self.id, other.id],
    hours,
    giverId,
    status: 'attesa',
    noticeId,
    proposedBy: self.id,
    score: input.score,
  };

  return {
    ok: true,
    exchange,
    avviso: {
      userId: other.id,
      body: corpoAvvisoProposta(self.name),
      href: '/scambio-concluso',
    },
  };
}

export type EsitoConferma =
  | { ok: false; reason: string }
  | {
      ok: true;
      exchange: Exchange;
      people: MembroScambio[];
      notices: Notice[];
      avviso: AvvisoScambio;
    };

export function confermareScambio(
  ctx: { people: MembroScambio[]; notices: Notice[] },
  exchangeRaw: Exchange,
  confirmerId: string,
): EsitoConferma {
  const exchange = normalizzaScambio(exchangeRaw);
  if (exchange.status === 'confermato') {
    return { ok: false, reason: messaggiScambio.giaConfermato };
  }
  if (exchange.proposedBy === confirmerId) {
    return { ok: false, reason: messaggiScambio.nonConfermareProprio };
  }
  if (!exchange.participantIds.includes(confirmerId)) {
    return { ok: false, reason: messaggiScambio.giaConfermato };
  }

  const proposer = ctx.people.find((person) => person.id === exchange.proposedBy);
  const confirmer = ctx.people.find((person) => person.id === confirmerId);
  if (!proposer || !confirmer) {
    return { ok: false, reason: messaggiScambio.giaConfermato };
  }

  const feedbackTarget = confirmer;

  const confirmed: Exchange = { ...exchange, status: 'confermato' };
  const rep = calcolaReputazioneDopoFeedback(
    feedbackTarget.reputation,
    feedbackTarget.feedbackCount,
    exchange.score,
  );

  const people = ctx.people.map((person) => {
    const ore = movimentoOrePerPersona(
      person.id,
      exchange.participantIds,
      exchange.giverId,
      exchange.hours,
      exchange.kind,
    );
    if (person.id === feedbackTarget.id) {
      return {
        ...person,
        reputation: rep.reputation,
        feedbackCount: rep.feedbackCount,
        hoursGiven: person.hoursGiven + ore.hoursGiven,
        hoursReceived: person.hoursReceived + ore.hoursReceived,
      };
    }
    if (ore.hoursGiven === 0 && ore.hoursReceived === 0) return person;
    return {
      ...person,
      hoursGiven: person.hoursGiven + ore.hoursGiven,
      hoursReceived: person.hoursReceived + ore.hoursReceived,
    };
  });

  let notices = ctx.notices.map(normalizzaAnnuncio);
  if (exchange.noticeId) {
    notices = notices.map((notice) =>
      notice.id === exchange.noticeId ? { ...notice, status: 'chiuso' as const } : notice,
    );
  }

  return {
    ok: true,
    exchange: confirmed,
    people,
    notices,
    avviso: {
      userId: exchange.proposedBy,
      body: corpoAvvisoConferma(confirmer.name),
      href: '/scambio-concluso',
    },
  };
}

export type EsitoRitiro =
  | { ok: false; reason: string }
  | { ok: true; exchangeId: string; avviso: AvvisoScambio };

export function ritirareScambio(
  exchangeRaw: Exchange,
  actorId: string,
  nomeProponente: string,
): EsitoRitiro {
  const exchange = normalizzaScambio(exchangeRaw);
  if (exchange.status === 'confermato') {
    return { ok: false, reason: messaggiScambio.giaConfermato };
  }
  if (exchange.proposedBy !== actorId) {
    return { ok: false, reason: messaggiScambio.soloProponenteRitira };
  }
  const otherId =
    exchange.participantIds[0] === actorId
      ? exchange.participantIds[1]
      : exchange.participantIds[0];
  return {
    ok: true,
    exchangeId: exchange.id,
    avviso: {
      userId: otherId,
      body: corpoAvvisoRitiro(nomeProponente),
      href: '/bacheca',
    },
  };
}
import {
  confermareScambio,
  messaggi,
  normalizzaAnnuncio,
  normalizzaScambio,
  proporreScambio,
  ritirareScambio,
  seedBoard,
  slug,
  uid,
  validaIngresso,
  validaProfilo,
  type Alert,
  type AvvisoScambio,
  type Bacheca,
  type Category,
  type Intent,
  type Kind,
  type Persisted,
  type CorpoPercorso,
  type Percorsi,
  type Person,
  type PersonaSessione,
} from '@communia/domain';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { api, ApiError } from '@/src/data/client';
import { dataMode } from '@/src/data/config';
import { loadLocal, remember } from '@/src/data/localBoard';
import { clearToken, writeToken } from '@/src/data/token';

export type JoinInput = {
  name: string;
  place: string;
  about: string;
  lat: number | null;
  lng: number | null;
  inviteCode: string;
};

export type NoticeInput = {
  intent: Intent;
  kind: Kind;
  category: Category;
  title: string;
  body: string;
};

export type EventInput = {
  title: string;
  at: string;
  place: string;
  body: string;
};

export type ExchangeInput = {
  otherId: string;
  kind: Kind;
  summary: string;
  score: number;
  hours: string;
  giver: 'io' | 'altra';
  noticeId?: string | null;
};

export type Result = { ok: true; id?: string } | { ok: false; reason: string };

type InvitePreview = { valid: true; inviterName?: string } | { valid: false };

type CommunityApi = {
  ready: boolean;
  mode: 'locale' | 'api';
  remoteNote: string | null;
  board: Persisted;
  me: Person | null;
  exit: () => Promise<void>;
  join: (input: JoinInput) => Promise<Result>;
  previewInvite: (code: string) => Promise<InvitePreview>;
  saveProfile: (input: { place: string; about: string }) => Promise<Result>;
  setMyPhoto: (photo: string) => Promise<Result>;
  clearMyPhoto: () => Promise<Result>;
  markIntroSeen: () => Promise<void>;
  setMyPoint: (point: { lat: number; lng: number } | null) => Promise<void>;
  calcolaPercorso: (query: CorpoPercorso) => Promise<{ ok: true; routes: Percorsi } | { ok: false }>;
  addNotice: (input: NoticeInput) => Result;
  addEvent: (input: EventInput) => Result;
  sendMessage: (threadId: string, body: string) => void;
  openThread: (otherId: string, noticeId?: string) => string | null;
  proposeExchange: (input: ExchangeInput) => Promise<Result>;
  confirmExchange: (exchangeId: string) => Promise<Result>;
  withdrawExchange: (exchangeId: string) => Promise<Result>;
  markAlert: (id: string) => void;
  markThreadRead: (threadId: string) => void;
  reset: () => void;
  personByInvite: (code: string) => Person | null;
  refresh: () => Promise<void>;
};

const CommunityContext = createContext<CommunityApi | null>(null);

function emptyPerson(me: PersonaSessione): Person {
  return {
    ...me,
    memberKind: me.memberKind ?? 'persona',
    inviteCode: '',
    example: false,
  };
}

function alertFromAvviso(avviso: AvvisoScambio, at: string): Alert {
  return {
    id: uid('avviso'),
    userId: avviso.userId,
    at,
    read: false,
    body: avviso.body,
    href: avviso.href,
  };
}

function boardFromApi(snapshot: Bacheca, me: PersonaSessione): Persisted {
  return {
    ...snapshot,
    notices: snapshot.notices.map(normalizzaAnnuncio),
    exchanges: snapshot.exchanges.map((exchange) => normalizzaScambio(exchange)),
    people: snapshot.people.map((person) =>
      emptyPerson({
        ...person,
        introSeen: person.id === me.id ? me.introSeen : true,
      }),
    ),
    sessionUserId: me.id,
  };
}

export function CommunityProvider({ children }: { children: ReactNode }) {
  const [board, setBoard] = useState<Persisted>(seedBoard);
  const [ready, setReady] = useState(false);
  const [remoteNote, setRemoteNote] = useState<string | null>(null);
  const boardRef = useRef(board);
  useEffect(() => {
    boardRef.current = board;
  }, [board]);

  function commit(next: Persisted) {
    boardRef.current = next;
    setBoard(next);
    if (dataMode === 'locale') remember(next);
  }

  async function loadFromApi() {
    try {
      const session = await api.getSession();
      const snapshot = await api.getBoard();
      commit(boardFromApi(snapshot, session.me));
      setRemoteNote(null);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        commit({ ...seedBoard(), people: [], notices: [], exchanges: [], encyclopedia: boardRef.current.encyclopedia, sessionUserId: null });
        setRemoteNote(null);
        return;
      }
      setRemoteNote(messaggi.rete);
    }
  }

  useEffect(() => {
    let cancel = false;
    async function boot() {
      if (dataMode === 'locale') {
        const loaded = loadLocal();
        commit({
          ...loaded,
          people: loaded.people.map((person) => ({
            ...person,
            memberKind: person.memberKind ?? 'persona',
          })),
        });
        setReady(true);
        return;
      }
      try {
        await api.health();
        await loadFromApi();
      } catch {
        if (!cancel) setRemoteNote(messaggi.rete);
      }
      if (!cancel) setReady(true);
    }
    void boot();
    return () => {
      cancel = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- boot legge boardRef
  }, []);

  const apiSurface = useMemo<CommunityApi>(() => {
    const me = board.people.find((person) => person.id === board.sessionUserId) ?? null;

    async function writePhoto(photo: string): Promise<Result> {
      if (dataMode === 'api') {
        try {
          const next = await api.patchMe({ photo });
          const current = boardRef.current;
          commit({
            ...current,
            people: current.people.map((person) =>
              person.id === next.id ? emptyPerson(next) : person,
            ),
          });
          return { ok: true };
        } catch (error) {
          return { ok: false, reason: error instanceof ApiError ? error.message : messaggi.rete };
        }
      }
      const current = boardRef.current;
      const self = current.people.find((person) => person.id === current.sessionUserId);
      if (!self) return { ok: false, reason: messaggi.nessuno };
      const nextPerson = { ...self, photo: photo.trim() };
      commit({
        ...current,
        people: current.people.map((person) => (person.id === self.id ? nextPerson : person)),
      });
      return { ok: true };
    }

    return {
      ready,
      mode: dataMode,
      remoteNote,
      board,
      me,
      refresh: () => (dataMode === 'api' ? loadFromApi() : Promise.resolve()),
      personByInvite: (code) =>
        board.people.find((person) => person.inviteCode === code.trim().toLowerCase()) ?? null,
      previewInvite: async (code) => {
        if (dataMode === 'api') {
          try {
            return await api.previewInvite(code.trim().toLowerCase());
          } catch {
            return { valid: false };
          }
        }
        const person = boardRef.current.people.find(
          (item) => item.inviteCode === code.trim().toLowerCase(),
        );
        return person ? { valid: true, inviterName: person.name } : { valid: false };
      },
      exit: async () => {
        if (dataMode === 'api') {
          try {
            await api.deleteSession();
          } catch {
            /* token già perso */
          }
          await clearToken();
          commit({ ...boardRef.current, sessionUserId: null });
          return;
        }
        commit({ ...boardRef.current, sessionUserId: null });
      },
      join: async (input) => {
        const check = validaIngresso(input);
        if (!check.ok) return check;
        if (dataMode === 'api') {
          try {
            const opened = await api.createSession({
              inviteCode: input.inviteCode,
              name: input.name.trim(),
              place: input.place.trim(),
              about: input.about.trim(),
              lat: input.lat,
              lng: input.lng,
            });
            await writeToken(opened.token);
            const snapshot = await api.getBoard();
            commit(boardFromApi(snapshot, opened.me));
            setRemoteNote(null);
            return { ok: true };
          } catch (error) {
            return { ok: false, reason: error instanceof ApiError ? error.message : messaggi.rete };
          }
        }
        const name = input.name.trim();
        const place = input.place.trim();
        const about = input.about.trim();
        const inviter = boardRef.current.people.find(
          (person) => person.inviteCode === input.inviteCode.trim().toLowerCase(),
        );
        if (!inviter) return { ok: false, reason: messaggi.invitoNonValido };
        const current = boardRef.current;
        let inviteCode = `${slug(name)}-${slug(place)}`;
        if (current.people.some((person) => person.inviteCode === inviteCode)) {
          inviteCode = `${inviteCode}-${uid('i').slice(-4)}`;
        }
        const person: Person = {
          id: uid('persona'),
          name,
          place,
          lat: input.lat,
          lng: input.lng,
          about,
          photo: '',
          memberKind: 'persona',
          reputation: 0,
          feedbackCount: 0,
          hoursGiven: 0,
          hoursReceived: 0,
          joined: new Date().toISOString(),
          introSeen: false,
          inviteCode,
          example: false,
        };
        commit({ ...current, people: [...current.people, person], sessionUserId: person.id });
        return { ok: true };
      },
      saveProfile: async ({ place, about }) => {
        const check = validaProfilo({ place, about });
        if (!check.ok) return check;
        if (dataMode === 'api') {
          try {
            const next = await api.patchMe({ place: place.trim(), about: about.trim() });
            const current = boardRef.current;
            commit({
              ...current,
              people: current.people.map((person) =>
                person.id === next.id ? emptyPerson(next) : person,
              ),
            });
            return { ok: true };
          } catch (error) {
            return { ok: false, reason: error instanceof ApiError ? error.message : messaggi.rete };
          }
        }
        const current = boardRef.current;
        const self = current.people.find((person) => person.id === current.sessionUserId);
        if (!self) return { ok: false, reason: messaggi.nessuno };
        const nextPerson = { ...self, place: place.trim(), about: about.trim() };
        commit({
          ...current,
          people: current.people.map((person) => (person.id === self.id ? nextPerson : person)),
        });
        return { ok: true };
      },
      setMyPhoto: (photo) => writePhoto(photo),
      clearMyPhoto: () => writePhoto(''),
      markIntroSeen: async () => {
        if (dataMode === 'api') {
          try {
            const next = await api.patchMe({ introSeen: true });
            const current = boardRef.current;
            commit({
              ...current,
              people: current.people.map((person) =>
                person.id === next.id ? emptyPerson(next) : person,
              ),
            });
          } catch {
            setRemoteNote(messaggi.rete);
          }
          return;
        }
        const current = boardRef.current;
        const self = current.people.find((person) => person.id === current.sessionUserId);
        if (!self || self.introSeen) return;
        const nextPerson = { ...self, introSeen: true };
        commit({
          ...current,
          people: current.people.map((person) => (person.id === self.id ? nextPerson : person)),
        });
      },
      calcolaPercorso: async (query) => {
        if (dataMode !== 'api') return { ok: false };
        try {
          const routes = await api.getRoutes(query);
          return { ok: true, routes };
        } catch {
          return { ok: false };
        }
      },
      setMyPoint: async (point) => {
        if (dataMode === 'api') {
          try {
            const next = await api.patchMe({ lat: point?.lat ?? null, lng: point?.lng ?? null });
            const current = boardRef.current;
            commit({
              ...current,
              people: current.people.map((person) =>
                person.id === next.id ? emptyPerson(next) : person,
              ),
            });
          } catch {
            setRemoteNote(messaggi.rete);
          }
          return;
        }
        const current = boardRef.current;
        const self = current.people.find((person) => person.id === current.sessionUserId);
        if (!self) return;
        const nextPerson = { ...self, lat: point?.lat ?? null, lng: point?.lng ?? null };
        commit({
          ...current,
          people: current.people.map((person) => (person.id === self.id ? nextPerson : person)),
        });
      },
      addNotice: (input) => {
        const current = boardRef.current;
        if (!current.sessionUserId) return { ok: false, reason: messaggi.nessuno };
        const title = input.title.trim();
        const body = input.body.trim();
        if (title.length < 3) return { ok: false, reason: 'Scrivi un titolo chiaro.' };
        if (body.length < 3) return { ok: false, reason: 'Scrivi il testo dell’annuncio.' };
        const notice = {
          id: uid('annuncio'),
          authorId: current.sessionUserId,
          intent: input.intent,
          kind: input.kind,
          category: input.category,
          title,
          body,
          at: new Date().toISOString(),
          status: 'aperto' as const,
        };
        commit({ ...current, notices: [notice, ...current.notices] });
        return { ok: true, id: notice.id };
      },
      addEvent: (input) => {
        const current = boardRef.current;
        const self = current.people.find((person) => person.id === current.sessionUserId);
        if (!self) return { ok: false, reason: messaggi.nessuno };
        const title = input.title.trim();
        const place = input.place.trim();
        const body = input.body.trim();
        if (title.length < 3) return { ok: false, reason: 'Scrivi il nome dell’evento.' };
        if (place.length < 2) return { ok: false, reason: 'Scrivi il luogo.' };
        if (body.length < 3) return { ok: false, reason: 'Scrivi due righe su cosa si fa.' };
        const event = {
          id: uid('evento'),
          title,
          at: input.at,
          place,
          body,
          hostId: self.id,
        };
        const alerts: Alert[] = current.people
          .filter((person) => person.id !== self.id)
          .map((person) => ({
            id: uid('avviso'),
            userId: person.id,
            at: new Date().toISOString(),
            read: false,
            body: `${self.name} ha aggiunto un evento: ${title}.`,
            href: '/calendario',
          }));
        commit({
          ...current,
          events: [...current.events, event],
          alerts: [...alerts, ...current.alerts],
        });
        return { ok: true };
      },
      openThread: (otherId, noticeId) => {
        const current = boardRef.current;
        const selfId = current.sessionUserId;
        if (!selfId || selfId === otherId) return null;
        const existing = current.threads.find(
          (thread) =>
            thread.participantIds.includes(selfId) && thread.participantIds.includes(otherId),
        );
        if (existing) return existing.id;
        const thread = {
          id: uid('chat'),
          participantIds: [selfId, otherId] as [string, string],
          noticeId: noticeId ?? null,
        };
        commit({ ...current, threads: [...current.threads, thread] });
        return thread.id;
      },
      sendMessage: (threadId, body) => {
        const text = body.trim();
        if (!text) return;
        const current = boardRef.current;
        const self = current.people.find((person) => person.id === current.sessionUserId);
        const thread = current.threads.find((item) => item.id === threadId);
        if (!self || !thread) return;
        const otherId = thread.participantIds.find((id) => id !== self.id);
        const message = {
          id: uid('msg'),
          threadId,
          authorId: self.id,
          body: text,
          at: new Date().toISOString(),
        };
        const alert: Alert | null = otherId
          ? {
              id: uid('avviso'),
              userId: otherId,
              at: message.at,
              read: false,
              body: `${self.name} ti ha scritto.`,
              href: `/chat/${threadId}`,
            }
          : null;
        commit({
          ...current,
          messages: [...current.messages, message],
          alerts: alert ? [alert, ...current.alerts] : current.alerts,
        });
      },
      proposeExchange: async (input) => {
        const current = boardRef.current;
        const selfId = current.sessionUserId;
        if (!selfId) return { ok: false, reason: messaggi.nessuno };
        if (dataMode === 'api') {
          try {
            await api.proposeExchange({
              otherId: input.otherId,
              kind: input.kind,
              summary: input.summary,
              score: input.score,
              hours: input.hours,
              giver: input.giver,
              noticeId: input.noticeId ?? undefined,
            });
            await loadFromApi();
            return { ok: true };
          } catch (error) {
            return { ok: false, reason: error instanceof ApiError ? error.message : messaggi.rete };
          }
        }
        const esito = proporreScambio(
          {
            people: current.people,
            notices: current.notices,
            exchanges: current.exchanges,
          },
          {
            selfId,
            otherId: input.otherId,
            kind: input.kind,
            summary: input.summary,
            score: input.score,
            hours: input.hours,
            giver: input.giver,
            noticeId: input.noticeId ?? null,
          },
          { exchangeId: uid('scambio'), at: new Date().toISOString() },
        );
        if (!esito.ok) return esito;
        commit({
          ...current,
          exchanges: [...current.exchanges, esito.exchange],
          alerts: [alertFromAvviso(esito.avviso, esito.exchange.at), ...current.alerts],
        });
        return { ok: true };
      },
      confirmExchange: async (exchangeId) => {
        const current = boardRef.current;
        const selfId = current.sessionUserId;
        if (!selfId) return { ok: false, reason: messaggi.nessuno };
        if (dataMode === 'api') {
          try {
            await api.confirmExchange(exchangeId);
            await loadFromApi();
            return { ok: true };
          } catch (error) {
            return { ok: false, reason: error instanceof ApiError ? error.message : messaggi.rete };
          }
        }
        const exchange = current.exchanges.find((item) => item.id === exchangeId);
        if (!exchange) return { ok: false, reason: messaggi.nessuno };
        const esito = confermareScambio(
          { people: current.people, notices: current.notices },
          exchange,
          selfId,
        );
        if (!esito.ok) return esito;
        commit({
          ...current,
          exchanges: current.exchanges.map((item) => (item.id === exchangeId ? esito.exchange : item)),
          people: esito.people,
          notices: esito.notices,
          alerts: [alertFromAvviso(esito.avviso, new Date().toISOString()), ...current.alerts],
        });
        return { ok: true };
      },
      withdrawExchange: async (exchangeId) => {
        const current = boardRef.current;
        const self = current.people.find((person) => person.id === current.sessionUserId);
        if (!self) return { ok: false, reason: messaggi.nessuno };
        if (dataMode === 'api') {
          try {
            await api.withdrawExchange(exchangeId);
            await loadFromApi();
            return { ok: true };
          } catch (error) {
            return { ok: false, reason: error instanceof ApiError ? error.message : messaggi.rete };
          }
        }
        const exchange = current.exchanges.find((item) => item.id === exchangeId);
        if (!exchange) return { ok: false, reason: messaggi.nessuno };
        const esito = ritirareScambio(exchange, self.id, self.name);
        if (!esito.ok) return esito;
        commit({
          ...current,
          exchanges: current.exchanges.filter((item) => item.id !== exchangeId),
          alerts: [alertFromAvviso(esito.avviso, new Date().toISOString()), ...current.alerts],
        });
        return { ok: true };
      },
      markAlert: (id) => {
        const current = boardRef.current;
        const alert = current.alerts.find((item) => item.id === id);
        if (!alert || alert.read) return;
        const next = { ...alert, read: true };
        commit({
          ...current,
          alerts: current.alerts.map((item) => (item.id === id ? next : item)),
        });
      },
      markThreadRead: (threadId) => {
        const current = boardRef.current;
        const selfId = current.sessionUserId;
        if (!selfId) return;
        const href = `/chat/${threadId}`;
        let changed = false;
        const alerts = current.alerts.map((alert) => {
          if (alert.userId === selfId && !alert.read && alert.href === href) {
            changed = true;
            return { ...alert, read: true };
          }
          return alert;
        });
        if (!changed) return;
        commit({ ...current, alerts });
      },
      reset: () => {
        commit(seedBoard());
        setRemoteNote(null);
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- loadFromApi via boardRef
  }, [board, ready, remoteNote]);

  return <CommunityContext.Provider value={apiSurface}>{children}</CommunityContext.Provider>;
}

export function useCommunity(): CommunityApi {
  const value = useContext(CommunityContext);
  if (!value) throw new Error('Communia: manca il provider');
  return value;
}

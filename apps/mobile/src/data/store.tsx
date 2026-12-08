import {
  applyPatchAppartenenza,
  applyPatchPersona,
  composeShareText,
  confermareScambio,
  creaComunitaConReferente,
  filtraPerComunita,
  haRuolo,
  membershipFor,
  messaggi,
  messaggiComunita,
  nuovaMembershipVuota,
  proporreScambio,
  puoCreareComunita,
  ritirareScambio,
  seedBoard,
  slug,
  uid,
  validaIngresso,
  validaNomeComunita,
  validaProfilo,
  validaRuolo,
  webUrlPerInvito,
  type Alert,
  type AppartenenzaInSessione,
  type AvvisoScambio,
  type CommunityRole,
  type InvitoEmesso,
  type Persisted,
  type Person,
  type PersonaSessione,
  type Sessione,
} from '@communia/domain';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { api, ApiError, type CreatedInviteAlert } from '@/src/data/client';
import { dataMode } from '@/src/data/config';
import { loadLocal, remember } from '@/src/data/localBoard';
import {
  consumeInvite,
  findInvite,
  loadInvites,
  registerInvite,
  rememberInvites,
  type LocalInvite,
} from '@/src/data/localInvites';
import {
  applyMembroScambi,
  applySessionToPersisted,
  boardViewFor,
  communityName,
  emptyBoardView,
  membriScambioInCommunity,
  membershipsInSession,
  operationalAlert,
  roleRequiredFor,
  sessionMe,
  unreadAlerts,
  type BoardView,
} from '@/src/data/sessionView';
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
  intent: import('@communia/domain').Intent;
  kind: import('@communia/domain').Kind;
  category: import('@communia/domain').Category;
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
  kind: import('@communia/domain').Kind;
  summary: string;
  score: number;
  hours: string;
  giver: 'io' | 'altra';
  noticeId?: string | null;
};

export type Result = { ok: true; id?: string } | { ok: false; reason: string };

type InvitePreview =
  | { valid: true; communityId: string; communityName: string; inviterName?: string }
  | { valid: false; reason?: string; title?: string };

type PendingInviteAlert = { ok: true; communityName: string } | { ok: false; reason: string; title?: string };

export type CommunityApi = {
  ready: boolean;
  mode: 'locale' | 'api';
  remoteNote: string | null;
  board: BoardView;
  me: PersonaSessione | null;
  roleRequired: boolean;
  activeCommunityName: string;
  memberships: AppartenenzaInSessione[];
  exit: () => Promise<void>;
  join: (input: JoinInput) => Promise<Result>;
  redeemInviteCode: (code: string) => Promise<PendingInviteAlert>;
  previewInvite: (code: string) => Promise<InvitePreview>;
  saveRole: (communityId: string, role: CommunityRole) => Promise<Result>;
  switchCommunity: (communityId: string) => Promise<Result>;
  createCommunity: (name: string) => Promise<Result>;
  acceptPendingInvite: (alertId: string) => Promise<Result>;
  issueInvite: () => Promise<InvitoEmesso | null>;
  saveProfile: (input: { place: string; about: string }) => Promise<Result>;
  setMyPhoto: (photo: string) => Promise<Result>;
  clearMyPhoto: () => Promise<Result>;
  markIntroSeen: () => Promise<void>;
  setMyPoint: (point: { lat: number; lng: number } | null) => Promise<void>;
  calcolaPercorso: (query: import('@communia/domain').CorpoPercorso) => Promise<{ ok: true; routes: import('@communia/domain').Percorsi } | { ok: false }>;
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
  refresh: () => Promise<void>;
};

const CommunityContext = createContext<CommunityApi | null>(null);

function alertFromAvviso(avviso: AvvisoScambio, at: string, communityId: string): Alert {
  return operationalAlert({
    id: uid('avviso'),
    userId: avviso.userId,
    at,
    body: avviso.body,
    href: avviso.href,
    communityId,
  });
}

function pendingInviteAlert(input: {
  id: string;
  userId: string;
  communityId: string;
  communityName: string;
  inviterName?: string;
  at: string;
  inviteCode: string;
}): Alert {
  const body = input.inviterName
    ? `${input.inviterName} ti invita. Accetta per entrare solo in questa comunità.`
    : `Invito in ${input.communityName}. Accetta per entrare solo in questa comunità.`;
  return {
    id: input.id,
    userId: input.userId,
    at: input.at,
    read: false,
    body,
    href: `/scelta-ruolo?comunita=${encodeURIComponent(input.communityId)}`,
    kind: 'pending_invite',
    communityId: input.communityId,
    inviteId: input.inviteCode,
  };
}

function mintInviteCode(person: Person, place: string): string {
  let inviteCode = `${slug(person.name)}-${slug(place)}`;
  return inviteCode;
}

export function CommunityProvider({ children }: { children: ReactNode }) {
  const [persisted, setPersisted] = useState<Persisted>(seedBoard);
  const [apiSession, setApiSession] = useState<Sessione | null>(null);
  const [apiBoard, setApiBoard] = useState<BoardView | null>(null);
  const [ready, setReady] = useState(false);
  const [remoteNote, setRemoteNote] = useState<string | null>(null);
  const [localInvites, setLocalInvites] = useState<LocalInvite[]>([]);
  const pendingInviteByPerson = useRef<Record<string, string>>({});
  const boardRef = useRef(persisted);
  const invitesRef = useRef(localInvites);

  useEffect(() => {
    boardRef.current = persisted;
  }, [persisted]);
  useEffect(() => {
    invitesRef.current = localInvites;
  }, [localInvites]);

  function commit(next: Persisted) {
    boardRef.current = next;
    setPersisted(next);
    if (dataMode === 'locale') remember(next);
  }

  function commitInvites(next: LocalInvite[]) {
    invitesRef.current = next;
    setLocalInvites(next);
    rememberInvites(next);
  }

  async function syncApiSession(session: Sessione) {
    setApiSession(session);
    commit(applySessionToPersisted(boardRef.current, session));
  }

  async function loadFromApi() {
    try {
      const session = await api.getSession();
      const snapshot = await api.getBoard();
      await syncApiSession(session);
      const activeId = session.activeCommunityId ?? session.memberships[0]?.communityId ?? '';
      setApiBoard({
        ...snapshot,
        communities: boardRef.current.communities,
        memberships: session.memberships.map((item) => ({
          id: `mbr-${item.communityId}`,
          personId: session.me.id,
          communityId: item.communityId,
          role: item.role,
          place: item.place,
          lat: item.lat,
          lng: item.lng,
          reputation: item.reputation,
          feedbackCount: item.feedbackCount,
          hoursGiven: item.hoursGiven,
          hoursReceived: item.hoursReceived,
          joined: item.joined,
        })),
        activeCommunityId: activeId,
      });
      setRemoteNote(null);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setApiSession(null);
        setApiBoard(null);
        commit({ ...seedBoard(), sessionUserId: null, activeCommunityId: null });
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
        commit(loaded);
        commitInvites(loadInvites(loaded));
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
    const me =
      dataMode === 'api' && apiSession
        ? apiSession.me
        : sessionMe(persisted);
    const roleRequired =
      dataMode === 'api' && apiSession ? apiSession.roleRequired : roleRequiredFor(persisted, persisted.sessionUserId);
    const memberships =
      dataMode === 'api' && apiSession
        ? apiSession.memberships
        : membershipsInSession(persisted, persisted.sessionUserId);
    const activeCommunityName = communityName(
      persisted,
      dataMode === 'api' ? (apiSession?.activeCommunityId ?? null) : persisted.activeCommunityId,
    );
    const board =
      dataMode === 'api' && apiBoard
        ? apiBoard
        : boardViewFor(persisted) ?? emptyBoardView(persisted);

    async function applyApiSession(session: Sessione) {
      await syncApiSession(session);
      const snapshot = await api.getBoard();
      const activeId = session.activeCommunityId ?? '';
      setApiBoard({
        ...snapshot,
        communities: boardRef.current.communities,
        memberships: boardRef.current.memberships.filter(
          (item) => item.personId === session.me.id,
        ),
        activeCommunityId: activeId,
      });
    }

    async function writePhoto(photo: string): Promise<Result> {
      if (dataMode === 'api') {
        try {
          const next = await api.patchMe({ photo });
          if (apiSession) await syncApiSession({ ...apiSession, me: next });
          return { ok: true };
        } catch (error) {
          return { ok: false, reason: error instanceof ApiError ? error.message : messaggi.rete };
        }
      }
      const current = boardRef.current;
      const selfId = current.sessionUserId;
      if (!selfId) return { ok: false, reason: messaggi.nessuno };
      const nextPeople = current.people.map((person) =>
        person.id === selfId ? applyPatchPersona(person, { photo }) : person,
      );
      commit({ ...current, people: nextPeople });
      return { ok: true };
    }

    return {
      ready,
      mode: dataMode,
      remoteNote,
      board,
      me,
      roleRequired,
      activeCommunityName,
      memberships,
      refresh: () => (dataMode === 'api' ? loadFromApi() : Promise.resolve()),
      previewInvite: async (code) => {
        if (dataMode === 'api') {
          try {
            return await api.previewInvite(code.trim().toLowerCase());
          } catch (error) {
            if (error instanceof ApiError) {
              return { valid: false, reason: error.message, title: inviteErrorTitle(error.message) };
            }
            return { valid: false };
          }
        }
        const invite = findInvite(invitesRef.current, code);
        if (!invite || invite.usedAt) {
          return {
            valid: false,
            reason: invite?.usedAt ? messaggi.invitoGiaUsato : messaggi.invitoNonValido,
            title: invite?.usedAt ? 'Invito già usato' : 'Questo invito non è valido',
          };
        }
        const inviter = invite.inviterId
          ? boardRef.current.people.find((person) => person.id === invite.inviterId)
          : undefined;
        return {
          valid: true,
          communityId: invite.communityId,
          communityName: communityName(boardRef.current, invite.communityId),
          inviterName: inviter?.name,
        };
      },
      redeemInviteCode: async (code) => {
        const trimmed = code.trim().toLowerCase();
        if (!trimmed) return { ok: false, reason: 'Manca il codice. Chiedilo a chi è già dentro.' };
        if (dataMode === 'api') {
          try {
            const result = await api.createSession(
              { inviteCode: trimmed, name: '', place: '', about: '', lat: null, lng: null },
              true,
            );
            if ((result as CreatedInviteAlert).alertCreated) {
              await loadFromApi();
              const name =
                memberships.find((item) => item.communityId !== apiSession?.activeCommunityId)?.communityName ??
                'un’altra comunità';
              return { ok: true, communityName: name };
            }
            return { ok: false, reason: messaggi.invitoNonValido };
          } catch (error) {
            const message = error instanceof ApiError ? error.message : messaggi.rete;
            return {
              ok: false,
              reason: message,
              title: error instanceof ApiError ? inviteErrorTitle(error.message) : undefined,
            };
          }
        }
        const current = boardRef.current;
        const selfId = current.sessionUserId;
        if (!selfId) return { ok: false, reason: messaggi.nessuno };
        const invite = findInvite(invitesRef.current, trimmed);
        if (!invite || invite.usedAt) {
          return {
            ok: false,
            reason: invite?.usedAt ? messaggi.invitoGiaUsato : messaggi.invitoNonValido,
            title: invite?.usedAt ? 'Invito già usato' : 'Questo invito non è valido',
          };
        }
        if (membershipFor(current.memberships, selfId, invite.communityId)) {
          const nome = communityName(current, invite.communityId);
          return {
            ok: false,
            reason: messaggiComunita.giaInComunita(nome),
            title: 'Sei già in questa comunità',
          };
        }
        const inviter = invite.inviterId
          ? current.people.find((person) => person.id === invite.inviterId)
          : undefined;
        const at = new Date().toISOString();
        const alert = pendingInviteAlert({
          id: uid('avviso'),
          userId: selfId,
          communityId: invite.communityId,
          communityName: communityName(current, invite.communityId),
          inviterName: inviter?.name,
          at,
          inviteCode: invite.code,
        });
        commit({ ...current, alerts: [alert, ...current.alerts] });
        return { ok: true, communityName: communityName(current, invite.communityId) };
      },
      exit: async () => {
        if (dataMode === 'api') {
          try {
            await api.deleteSession();
          } catch {
            /* token già perso */
          }
          await clearToken();
          setApiSession(null);
          setApiBoard(null);
          commit({ ...boardRef.current, sessionUserId: null, activeCommunityId: null });
          return;
        }
        pendingInviteByPerson.current = {};
        commit({ ...boardRef.current, sessionUserId: null, activeCommunityId: null });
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
            if ((opened as CreatedInviteAlert).alertCreated) {
              return { ok: false, reason: messaggi.nessuno };
            }
            const session = opened as import('@communia/domain').SessioneAperta;
            await writeToken(session.token);
            await applyApiSession(session);
            const snapshot = await api.getBoard();
            setApiBoard({
              ...snapshot,
              communities: boardRef.current.communities,
              memberships: boardRef.current.memberships.filter((item) => item.personId === session.me.id),
              activeCommunityId: session.activeCommunityId ?? '',
            });
            setRemoteNote(null);
            return { ok: true };
          } catch (error) {
            return { ok: false, reason: error instanceof ApiError ? error.message : messaggi.rete };
          }
        }
        const invite = findInvite(invitesRef.current, input.inviteCode);
        if (!invite || invite.usedAt) {
          return {
            ok: false,
            reason: invite?.usedAt ? messaggi.invitoGiaUsato : messaggi.invitoNonValido,
          };
        }
        const current = boardRef.current;
        const name = input.name.trim();
        const place = input.place.trim();
        const about = input.about.trim();
        const person: Person = {
          id: uid('persona'),
          name,
          about,
          photo: '',
          memberKind: 'persona',
          introSeen: false,
          inviteCode: '',
          example: false,
        };
        const membership = nuovaMembershipVuota({
          id: uid('mbr'),
          personId: person.id,
          communityId: invite.communityId,
          place,
          lat: input.lat,
          lng: input.lng,
          joined: new Date().toISOString(),
        });
        pendingInviteByPerson.current[person.id] = invite.code;
        commit({
          ...current,
          people: [...current.people, person],
          memberships: [...current.memberships, membership],
          sessionUserId: person.id,
          activeCommunityId: invite.communityId,
        });
        return { ok: true };
      },
      saveRole: async (communityId, role) => {
        const checked = validaRuolo(role);
        if (!checked.ok) return checked;
        if (dataMode === 'api') {
          try {
            const session = await api.setMembershipRole(communityId, checked.role);
            await applyApiSession(session);
            return { ok: true };
          } catch (error) {
            return {
              ok: false,
              reason:
                error instanceof ApiError ? error.message : 'Non siamo riusciti a salvare. Riprova.',
            };
          }
        }
        const current = boardRef.current;
        const selfId = current.sessionUserId;
        if (!selfId) return { ok: false, reason: messaggi.nessuno };
        const membership = membershipFor(current.memberships, selfId, communityId);
        if (!membership) return { ok: false, reason: messaggiComunita.appartenenzaSconosciuta };
        const nextMemberships = current.memberships.map((item) =>
          item.id === membership.id ? { ...item, role: checked.role } : item,
        );
        let people = current.people;
        const self = people.find((person) => person.id === selfId);
        if (self && !self.inviteCode) {
          const code = mintInviteCode(self, membership.place);
          const unique = people.some((person) => person.inviteCode === code)
            ? `${code}-${uid('i').slice(-4)}`
            : code;
          people = people.map((person) =>
            person.id === selfId ? { ...person, inviteCode: unique } : person,
          );
          const invites = registerInvite(invitesRef.current, {
            code: unique,
            communityId,
            inviterId: selfId,
          });
          commitInvites(invites);
        }
        const pendingCode = pendingInviteByPerson.current[selfId];
        let invites = invitesRef.current;
        if (pendingCode) {
          invites = consumeInvite(invites, pendingCode, new Date().toISOString());
          commitInvites(invites);
          delete pendingInviteByPerson.current[selfId];
        }
        const alerts = current.alerts.filter(
          (alert) =>
            !(
              alert.kind === 'pending_invite' &&
              alert.userId === selfId &&
              alert.communityId === communityId
            ),
        );
        commit({
          ...current,
          people,
          memberships: nextMemberships,
          alerts,
          activeCommunityId: communityId,
        });
        return { ok: true };
      },
      switchCommunity: async (communityId) => {
        if (dataMode === 'api') {
          try {
            const session = await api.setActiveCommunity(communityId);
            await applyApiSession(session);
            return { ok: true };
          } catch (error) {
            return { ok: false, reason: error instanceof ApiError ? error.message : messaggi.rete };
          }
        }
        const current = boardRef.current;
        const selfId = current.sessionUserId;
        if (!selfId) return { ok: false, reason: messaggi.nessuno };
        const membership = membershipFor(current.memberships, selfId, communityId);
        if (!membership || !haRuolo(membership)) {
          return { ok: false, reason: messaggiComunita.appartenenzaSconosciuta };
        }
        commit({ ...current, activeCommunityId: communityId });
        return { ok: true };
      },
      createCommunity: async (name) => {
        const check = validaNomeComunita(name);
        if (!check.ok) return check;
        if (dataMode === 'api') {
          try {
            const created = await api.createCommunity(name.trim());
            await applyApiSession(created.session);
            return { ok: true };
          } catch (error) {
            return { ok: false, reason: error instanceof ApiError ? error.message : messaggi.rete };
          }
        }
        const current = boardRef.current;
        const selfId = current.sessionUserId;
        if (!selfId || !current.activeCommunityId) return { ok: false, reason: messaggi.nessuno };
        const activeMembership = membershipFor(
          current.memberships,
          selfId,
          current.activeCommunityId,
        );
        if (!puoCreareComunita(activeMembership)) {
          return { ok: false, reason: messaggiComunita.soloReferente };
        }
        const person = current.people.find((item) => item.id === selfId);
        if (!person) return { ok: false, reason: messaggi.nessuno };
        const communityId = uid('comunita');
        const created = creaComunitaConReferente({
          communityId,
          name: name.trim(),
          personId: selfId,
          membershipId: uid('mbr'),
          place: activeMembership?.place ?? '',
          lat: activeMembership?.lat ?? null,
          lng: activeMembership?.lng ?? null,
          joined: new Date().toISOString(),
        });
        commit({
          ...current,
          communities: [...current.communities, created.community],
          memberships: [...current.memberships, created.membership],
          activeCommunityId: communityId,
          notices: current.notices,
          events: current.events,
          exchanges: current.exchanges,
          threads: current.threads,
          messages: current.messages,
          alerts: current.alerts,
        });
        return { ok: true };
      },
      acceptPendingInvite: async (alertId) => {
        if (dataMode === 'api') {
          try {
            const session = await api.acceptInviteAlert(alertId);
            await applyApiSession(session);
            return { ok: true };
          } catch (error) {
            return { ok: false, reason: error instanceof ApiError ? error.message : messaggi.rete };
          }
        }
        const current = boardRef.current;
        const selfId = current.sessionUserId;
        const alert = current.alerts.find((item) => item.id === alertId);
        if (!alert || alert.kind !== 'pending_invite' || !alert.communityId || !alert.inviteId) {
          return { ok: false, reason: messaggi.nessuno };
        }
        if (membershipFor(current.memberships, selfId!, alert.communityId)) {
          return { ok: false, reason: messaggiComunita.giaInComunita(communityName(current, alert.communityId)) };
        }
        const activeMembership = activeMembershipForCopy(current, selfId!);
        const membership = nuovaMembershipVuota({
          id: uid('mbr'),
          personId: selfId!,
          communityId: alert.communityId,
          place: activeMembership?.place ?? '',
          lat: activeMembership?.lat ?? null,
          lng: activeMembership?.lng ?? null,
          joined: new Date().toISOString(),
        });
        pendingInviteByPerson.current[selfId!] = alert.inviteId;
        commit({
          ...current,
          memberships: [...current.memberships, membership],
          activeCommunityId: alert.communityId,
          alerts: current.alerts.map((item) => (item.id === alertId ? { ...item, read: true } : item)),
        });
        return { ok: true };
      },
      issueInvite: async () => {
        if (dataMode === 'api') {
          try {
            return await api.issueInvite();
          } catch {
            return null;
          }
        }
        const current = boardRef.current;
        const selfId = current.sessionUserId;
        const activeId = current.activeCommunityId;
        if (!selfId || !activeId) return null;
        const person = current.people.find((item) => item.id === selfId);
        const membership = membershipFor(current.memberships, selfId, activeId);
        if (!person || !membership) return null;
        let code = person.inviteCode;
        if (!code) {
          code = mintInviteCode(person, membership.place);
          if (current.people.some((item) => item.inviteCode === code)) {
            code = `${code}-${uid('i').slice(-4)}`;
          }
          commit({
            ...current,
            people: current.people.map((item) => (item.id === selfId ? { ...item, inviteCode: code } : item)),
          });
          commitInvites(
            registerInvite(invitesRef.current, { code, communityId: activeId, inviterId: selfId }),
          );
        }
        const community = communityName(current, activeId);
        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        const webUrl = webUrlPerInvito(origin, code);
        return {
          code,
          inviterName: person.name,
          webUrl,
          shareText: composeShareText({ code, webUrl, communityName: community, inviterName: person.name }),
        };
      },
      saveProfile: async ({ place, about }) => {
        const check = validaProfilo({ place, about });
        if (!check.ok) return check;
        if (dataMode === 'api') {
          try {
            const next = await api.patchMe({ place: place.trim(), about: about.trim() });
            if (apiSession) await syncApiSession({ ...apiSession, me: next });
            return { ok: true };
          } catch (error) {
            return { ok: false, reason: error instanceof ApiError ? error.message : messaggi.rete };
          }
        }
        const current = boardRef.current;
        const selfId = current.sessionUserId;
        const activeId = current.activeCommunityId;
        if (!selfId || !activeId) return { ok: false, reason: messaggi.nessuno };
        const person = current.people.find((item) => item.id === selfId);
        const membership = membershipFor(current.memberships, selfId, activeId);
        if (!person || !membership) return { ok: false, reason: messaggi.nessuno };
        commit({
          ...current,
          people: current.people.map((item) =>
            item.id === selfId ? applyPatchPersona(item, { about: about.trim() }) : item,
          ),
          memberships: current.memberships.map((item) =>
            item.id === membership.id ? applyPatchAppartenenza(item, { place: place.trim() }) : item,
          ),
        });
        return { ok: true };
      },
      setMyPhoto: (photo) => writePhoto(photo),
      clearMyPhoto: () => writePhoto(''),
      markIntroSeen: async () => {
        if (dataMode === 'api') {
          try {
            const next = await api.patchMe({ introSeen: true });
            if (apiSession) await syncApiSession({ ...apiSession, me: next });
          } catch {
            setRemoteNote(messaggi.rete);
          }
          return;
        }
        const current = boardRef.current;
        const selfId = current.sessionUserId;
        const self = current.people.find((person) => person.id === selfId);
        if (!self || self.introSeen) return;
        commit({
          ...current,
          people: current.people.map((person) =>
            person.id === selfId ? applyPatchPersona(person, { introSeen: true }) : person,
          ),
        });
      },
      setMyPoint: async (point) => {
        if (dataMode === 'api') {
          try {
            const next = await api.patchMe({ lat: point?.lat ?? null, lng: point?.lng ?? null });
            if (apiSession) await syncApiSession({ ...apiSession, me: next });
          } catch {
            setRemoteNote(messaggi.rete);
          }
          return;
        }
        const current = boardRef.current;
        const selfId = current.sessionUserId;
        const activeId = current.activeCommunityId;
        if (!selfId || !activeId) return;
        const membership = membershipFor(current.memberships, selfId, activeId);
        if (!membership) return;
        commit({
          ...current,
          memberships: current.memberships.map((item) =>
            item.id === membership.id
              ? applyPatchAppartenenza(item, { lat: point?.lat ?? null, lng: point?.lng ?? null })
              : item,
          ),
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
      addNotice: (input) => {
        const current = boardRef.current;
        const activeId = current.activeCommunityId;
        if (!current.sessionUserId || !activeId) return { ok: false, reason: messaggi.nessuno };
        const title = input.title.trim();
        const body = input.body.trim();
        if (title.length < 3) return { ok: false, reason: 'Scrivi un titolo chiaro.' };
        if (body.length < 3) return { ok: false, reason: 'Scrivi il testo dell’annuncio.' };
        const notice = {
          id: uid('annuncio'),
          communityId: activeId,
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
        const activeId = current.activeCommunityId;
        const self = current.people.find((person) => person.id === current.sessionUserId);
        if (!self || !activeId) return { ok: false, reason: messaggi.nessuno };
        const title = input.title.trim();
        const place = input.place.trim();
        const body = input.body.trim();
        if (title.length < 3) return { ok: false, reason: 'Scrivi il nome dell’evento.' };
        if (place.length < 2) return { ok: false, reason: 'Scrivi il luogo.' };
        if (body.length < 3) return { ok: false, reason: 'Scrivi due righe su cosa si fa.' };
        const event = {
          id: uid('evento'),
          communityId: activeId,
          title,
          at: input.at,
          place,
          body,
          hostId: self.id,
        };
        const memberIds = current.memberships
          .filter((item) => item.communityId === activeId && item.role != null)
          .map((item) => item.personId);
        const alerts: Alert[] = memberIds
          .filter((personId) => personId !== self.id)
          .map((personId) =>
            operationalAlert({
              id: uid('avviso'),
              userId: personId,
              at: new Date().toISOString(),
              body: `${self.name} ha aggiunto un evento: ${title}.`,
              href: '/calendario',
              communityId: activeId,
            }),
          );
        commit({
          ...current,
          events: [...current.events, event],
          alerts: [...alerts, ...current.alerts],
        });
        return { ok: true };
      },
      openThread: (otherId, noticeId) => {
        const current = boardRef.current;
        const activeId = current.activeCommunityId;
        const selfId = current.sessionUserId;
        if (!selfId || !activeId || selfId === otherId) return null;
        const existing = current.threads.find(
          (thread) =>
            thread.communityId === activeId &&
            thread.participantIds.includes(selfId) &&
            thread.participantIds.includes(otherId),
        );
        if (existing) return existing.id;
        const thread = {
          id: uid('chat'),
          communityId: activeId,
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
          ? operationalAlert({
              id: uid('avviso'),
              userId: otherId,
              at: message.at,
              body: `${self.name} ti ha scritto.`,
              href: `/chat/${threadId}`,
              communityId: thread.communityId,
            })
          : null;
        commit({
          ...current,
          messages: [...current.messages, message],
          alerts: alert ? [alert, ...current.alerts] : current.alerts,
        });
      },
      proposeExchange: async (input) => {
        const current = boardRef.current;
        const activeId = current.activeCommunityId;
        const selfId = current.sessionUserId;
        if (!selfId || !activeId) return { ok: false, reason: messaggi.nessuno };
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
        const members = membriScambioInCommunity(current, activeId);
        const esito = proporreScambio(
          {
            people: members,
            notices: filtraPerComunita(current.notices, activeId),
            exchanges: filtraPerComunita(current.exchanges, activeId),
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
          { exchangeId: uid('scambio'), at: new Date().toISOString(), communityId: activeId },
        );
        if (!esito.ok) return esito;
        commit({
          ...current,
          exchanges: [...current.exchanges, esito.exchange],
          alerts: [alertFromAvviso(esito.avviso, esito.exchange.at, activeId), ...current.alerts],
        });
        return { ok: true };
      },
      confirmExchange: async (exchangeId) => {
        const current = boardRef.current;
        const activeId = current.activeCommunityId;
        const selfId = current.sessionUserId;
        if (!selfId || !activeId) return { ok: false, reason: messaggi.nessuno };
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
        const members = membriScambioInCommunity(current, activeId);
        const esito = confermareScambio(
          { people: members, notices: filtraPerComunita(current.notices, activeId) },
          exchange,
          selfId,
        );
        if (!esito.ok) return esito;
        const withMembers = applyMembroScambi(current, activeId, esito.people);
        commit({
          ...withMembers,
          exchanges: current.exchanges.map((item) => (item.id === exchangeId ? esito.exchange : item)),
          notices: esito.notices,
          alerts: [alertFromAvviso(esito.avviso, new Date().toISOString(), activeId), ...current.alerts],
        });
        return { ok: true };
      },
      withdrawExchange: async (exchangeId) => {
        const current = boardRef.current;
        const activeId = current.activeCommunityId;
        const self = current.people.find((person) => person.id === current.sessionUserId);
        if (!self || !activeId) return { ok: false, reason: messaggi.nessuno };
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
          alerts: [alertFromAvviso(esito.avviso, new Date().toISOString(), activeId), ...current.alerts],
        });
        return { ok: true };
      },
      markAlert: (id) => {
        const current = boardRef.current;
        const alert = current.alerts.find((item) => item.id === id);
        if (!alert || alert.read) return;
        if (dataMode === 'api') {
          void api.markAlertRead(id).then(() => loadFromApi());
          return;
        }
        commit({
          ...current,
          alerts: current.alerts.map((item) => (item.id === id ? { ...item, read: true } : item)),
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
        const seeded = seedBoard();
        commit(seeded);
        commitInvites(loadInvites(seeded));
        setRemoteNote(null);
        setApiSession(null);
        setApiBoard(null);
        pendingInviteByPerson.current = {};
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- loadFromApi via boardRef
  }, [persisted, apiSession, apiBoard, ready, remoteNote, localInvites]);

  return <CommunityContext.Provider value={apiSurface}>{children}</CommunityContext.Provider>;
}

function activeMembershipForCopy(board: Persisted, personId: string) {
  const activeId = board.activeCommunityId;
  if (!activeId) return undefined;
  return membershipFor(board.memberships, personId, activeId);
}

function inviteErrorTitle(message: string): string | undefined {
  if (message.includes('già un’appartenenza')) return 'Sei già in questa comunità';
  if (message.includes('non può essere usato')) return 'Invito già usato';
  if (message.includes('non corrisponde')) return 'Questo invito non è valido';
  return undefined;
}

export function useCommunity(): CommunityApi {
  const value = useContext(CommunityContext);
  if (!value) throw new Error('Communia: manca il provider');
  return value;
}

export function useUnreadAlerts(): number {
  const { board, me } = useCommunity();
  if (!me) return 0;
  return unreadAlerts(
    {
      ...seedBoard(),
      alerts: board.alerts,
      activeCommunityId: board.activeCommunityId,
      sessionUserId: me.id,
      communities: board.communities,
      memberships: board.memberships,
      people: [],
      notices: [],
      threads: [],
      messages: [],
      events: [],
      exchanges: [],
      encyclopedia: [],
    },
    me.id,
  );
}
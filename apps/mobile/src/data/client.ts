import {
  messaggi,
  type AnteprimaInvito,
  type Bacheca,
  type CorpoCreaSessione,
  type CorpoErrore,
  type CorpoPatchPersona,
  type CorpoPercorso,
  type CorpoScambio,
  type Exchange,
  type InvitoEmesso,
  type Percorsi,
  type PersonaSessione,
  type Sessione,
  type SessioneAperta,
} from '@communia/domain';

import { apiUrl } from './config';
import { clearToken, readToken } from './token';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

async function parseError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as CorpoErrore;
    return new ApiError(response.status, body.error.code, body.error.message);
  } catch {
    return new ApiError(response.status, 'unavailable', messaggi.rete);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!apiUrl) throw new ApiError(0, 'unavailable', messaggi.rete);
  const token = await readToken();
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  let response: Response;
  try {
    response = await fetch(`${apiUrl}${path}`, { ...init, headers });
  } catch {
    throw new ApiError(0, 'unavailable', messaggi.rete);
  }
  if (response.status === 204) return undefined as T;
  if (response.status === 401) {
    await clearToken();
    throw new ApiError(401, 'unauthenticated', messaggi.nessuno);
  }
  if (!response.ok) throw await parseError(response);
  return (await response.json()) as T;
}

export type CreatedInviteAlert = { ok: true; alertCreated: true };

export const api = {
  health: () => request<{ ok: true }>('/v1/health'),
  previewInvite: (code: string) => request<AnteprimaInvito>(`/v1/invites/${encodeURIComponent(code)}`),
  createSession: (body: CorpoCreaSessione, inviteOnly = false) =>
    request<SessioneAperta | CreatedInviteAlert>('/v1/session', {
      method: 'POST',
      body: JSON.stringify(
        inviteOnly ? { inviteCode: body.inviteCode } : body,
      ),
    }),
  getSession: () => request<Sessione>('/v1/session'),
  deleteSession: () => request<void>('/v1/session', { method: 'DELETE' }),
  setMembershipRole: (communityId: string, role: 'membro' | 'referente') =>
    request<Sessione>('/v1/memberships/role', {
      method: 'POST',
      body: JSON.stringify({ communityId, role }),
    }),
  setActiveCommunity: (communityId: string) =>
    request<Sessione>('/v1/session/active-community', {
      method: 'POST',
      body: JSON.stringify({ communityId }),
    }),
  createCommunity: (name: string) =>
    request<{ community: { id: string; name: string }; session: Sessione }>('/v1/communities', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
  acceptInviteAlert: (alertId: string) =>
    request<Sessione>(`/v1/alerts/${encodeURIComponent(alertId)}/accept-invite`, { method: 'POST' }),
  markAlertRead: (alertId: string) =>
    request<void>(`/v1/alerts/${encodeURIComponent(alertId)}/read`, { method: 'POST' }),
  issueInvite: () => request<InvitoEmesso>('/v1/invites', { method: 'POST', body: '{}' }),
  patchMe: (body: CorpoPatchPersona) =>
    request<PersonaSessione>('/v1/people/me', { method: 'PATCH', body: JSON.stringify(body) }),
  getBoard: () => request<Bacheca>('/v1/board'),
  proposeExchange: (body: CorpoScambio) =>
    request<Exchange>('/v1/exchanges', { method: 'POST', body: JSON.stringify(body) }),
  confirmExchange: (id: string) =>
    request<Exchange>(`/v1/exchanges/${encodeURIComponent(id)}/confirm`, { method: 'POST' }),
  withdrawExchange: (id: string) =>
    request<void>(`/v1/exchanges/${encodeURIComponent(id)}/withdraw`, { method: 'POST' }),
  getRoutes: (query: CorpoPercorso) => {
    const params = new URLSearchParams({
      fromLat: String(query.fromLat),
      fromLng: String(query.fromLng),
      toLat: String(query.toLat),
      toLng: String(query.toLng),
    });
    return request<Percorsi>(`/v1/routes?${params.toString()}`);
  },
};
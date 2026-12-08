import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../config', () => ({
  apiUrl: 'https://api.example',
  dataMode: 'api',
}));

vi.mock('../token', () => ({
  readToken: vi.fn(async () => 'tok'),
  clearToken: vi.fn(async () => undefined),
  writeToken: vi.fn(async () => undefined),
}));

import { api, ApiError } from '../client';
import { clearToken, readToken } from '../token';

describe('client HTTP', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: RequestInit) => {
        if (String(url).endsWith('/v1/health')) {
          return new Response(JSON.stringify({ ok: true }), { status: 200 });
        }
        if (String(url).includes('/v1/invites/') && !String(url).endsWith('/v1/invites')) {
          return new Response(
            JSON.stringify({
              valid: true,
              communityId: 'ca-bortolani',
              communityName: 'Ca Bortolani · Valsamoggia',
              inviterName: 'Pa',
            }),
            { status: 200 },
          );
        }
        if (String(url).endsWith('/v1/invites') && init?.method === 'POST') {
          return new Response(
            JSON.stringify({
              code: 'k7n2-w9qm',
              inviterName: 'Pa',
              webUrl: 'https://app.example/onboarding?codice=k7n2-w9qm',
              shareText: 'Pa ti invita in Ca Bortolani · Valsamoggia, su Communia.',
            }),
            { status: 201 },
          );
        }
        if (String(url).endsWith('/v1/session') && init?.method === 'POST') {
          const body = init.body ? JSON.parse(String(init.body)) : {};
          if (body.name === undefined || body.name === '') {
            return new Response(JSON.stringify({ ok: true, alertCreated: true }), { status: 201 });
          }
          return new Response(
            JSON.stringify({
              token: 'n',
              me: { id: '1', name: 'A', introSeen: false, place: '', about: '' },
              memberships: [],
              activeCommunityId: 'ca-bortolani',
              roleRequired: true,
            }),
            { status: 201 },
          );
        }
        if (String(url).endsWith('/v1/memberships/role') && init?.method === 'POST') {
          return new Response(
            JSON.stringify({
              me: { id: '1', name: 'A', introSeen: false },
              memberships: [{ communityId: 'ca-bortolani', communityName: 'Ca Bortolani · Valsamoggia', role: 'membro' }],
              activeCommunityId: 'ca-bortolani',
              roleRequired: false,
            }),
            { status: 200 },
          );
        }
        if (String(url).endsWith('/v1/session/active-community') && init?.method === 'POST') {
          return new Response(
            JSON.stringify({
              me: { id: '1' },
              memberships: [],
              activeCommunityId: 'altra',
              roleRequired: false,
            }),
            { status: 200 },
          );
        }
        if (String(url).endsWith('/v1/communities') && init?.method === 'POST') {
          return new Response(
            JSON.stringify({
              community: { id: 'nuova', name: 'Nuova' },
              session: {
                me: { id: '1' },
                memberships: [{ communityId: 'nuova', communityName: 'Nuova', role: 'referente' }],
                activeCommunityId: 'nuova',
                roleRequired: false,
              },
            }),
            { status: 201 },
          );
        }
        if (String(url).includes('/accept-invite') && init?.method === 'POST') {
          return new Response(
            JSON.stringify({
              me: { id: '1' },
              memberships: [{ communityId: 'altra', communityName: 'Altra', role: null }],
              activeCommunityId: 'altra',
              roleRequired: true,
            }),
            { status: 200 },
          );
        }
        if (String(url).includes('/v1/alerts/') && String(url).endsWith('/read') && init?.method === 'POST') {
          return new Response(null, { status: 204 });
        }
        if (String(url).endsWith('/v1/session') && init?.method === 'DELETE') {
          return new Response(null, { status: 204 });
        }
        if (String(url).endsWith('/v1/session')) {
          return new Response(JSON.stringify({ me: { id: '1' } }), { status: 200 });
        }
        if (String(url).endsWith('/v1/people/me')) {
          return new Response(JSON.stringify({ id: '1', introSeen: true }), { status: 200 });
        }
        if (String(url).includes('/v1/routes')) {
          return new Response(
            JSON.stringify({
              foot: { profile: 'foot', meters: 1400, seconds: 1080, geometry: [[44.34, 11.07], [44.35, 11.08]] },
              driving: { profile: 'driving', meters: 1800, seconds: 360, geometry: [[44.34, 11.07], [44.35, 11.08]] },
            }),
            { status: 200 },
          );
        }
        if (String(url).endsWith('/v1/board')) {
          return new Response(
            JSON.stringify({
              people: [],
              notices: [],
              threads: [],
              messages: [],
              events: [],
              exchanges: [],
              alerts: [],
              encyclopedia: [],
            }),
            { status: 200 },
          );
        }
        if (String(url).endsWith('/v1/exchanges') && init?.method === 'POST') {
          return new Response(
            JSON.stringify({
              id: 'scambio-1',
              at: '2026-01-01',
              kind: 'dono',
              summary: 'ok',
              participantIds: ['1', '2'],
              hours: null,
              giverId: null,
              status: 'attesa',
              noticeId: null,
              proposedBy: '1',
              score: 5,
            }),
            { status: 201 },
          );
        }
        if (String(url).includes('/v1/exchanges/') && String(url).endsWith('/confirm') && init?.method === 'POST') {
          return new Response(
            JSON.stringify({
              id: 'scambio-1',
              at: '2026-01-01',
              kind: 'dono',
              summary: 'ok',
              participantIds: ['1', '2'],
              hours: null,
              giverId: null,
              status: 'confermato',
              noticeId: null,
              proposedBy: '1',
              score: 5,
            }),
            { status: 200 },
          );
        }
        if (String(url).includes('/v1/exchanges/') && String(url).endsWith('/withdraw') && init?.method === 'POST') {
          return new Response(null, { status: 204 });
        }
        return new Response(JSON.stringify({ error: { code: 'not_found', message: 'x' } }), { status: 404 });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('chiama le rotte del taglio', async () => {
    await expect(api.health()).resolves.toEqual({ ok: true });
    await expect(api.previewInvite('ab')).resolves.toMatchObject({
      valid: true,
      communityName: 'Ca Bortolani · Valsamoggia',
      inviterName: 'Pa',
    });
    await expect(
      api.createSession({ inviteCode: 'ab', name: 'A', place: 'B', about: 'cc', lat: null, lng: null }),
    ).resolves.toMatchObject({ token: 'n' });
    await expect(api.getSession()).resolves.toMatchObject({ me: { id: '1' } });
    await expect(api.patchMe({ introSeen: true })).resolves.toMatchObject({ introSeen: true });
    await expect(api.getBoard()).resolves.toMatchObject({ notices: [] });
    await expect(
      api.getRoutes({ fromLat: 44.34, fromLng: 11.07, toLat: 44.35, toLng: 11.08 }),
    ).resolves.toMatchObject({
      foot: { profile: 'foot', geometry: [[44.34, 11.07], [44.35, 11.08]] },
    });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/v1/routes?fromLat=44.34'),
      expect.objectContaining({ headers: expect.any(Headers) }),
    );
    await expect(api.deleteSession()).resolves.toBeUndefined();
    await expect(
      api.proposeExchange({
        otherId: '2',
        kind: 'dono',
        summary: 'ok',
        score: 5,
        hours: '',
        giver: 'io',
      }),
    ).resolves.toMatchObject({ status: 'attesa' });
    await expect(api.confirmExchange('scambio-1')).resolves.toMatchObject({ status: 'confermato' });
    await expect(api.withdrawExchange('scambio-1')).resolves.toBeUndefined();
    await expect(api.setMembershipRole('ca-bortolani', 'membro')).resolves.toMatchObject({ roleRequired: false });
    await expect(api.setActiveCommunity('altra')).resolves.toMatchObject({ activeCommunityId: 'altra' });
    await expect(api.createCommunity('Nuova comunità')).resolves.toMatchObject({
      community: { name: 'Nuova' },
    });
    await expect(api.acceptInviteAlert('avviso-1')).resolves.toMatchObject({ roleRequired: true });
    await expect(api.markAlertRead('avviso-1')).resolves.toBeUndefined();
    await expect(api.issueInvite()).resolves.toMatchObject({ code: 'k7n2-w9qm' });
    await expect(
      api.createSession(
        { inviteCode: 'ab', name: '', place: '', about: '', lat: null, lng: null },
        true,
      ),
    ).resolves.toMatchObject({ alertCreated: true });
  });

  it('parse di errore non JSON', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('nope', { status: 500 })));
    await expect(api.getBoard()).rejects.toMatchObject({ code: 'unavailable' });
  });

  it('rete assente', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('offline');
      }),
    );
    await expect(api.health()).rejects.toMatchObject({ code: 'unavailable' });
  });

  it('errore JSON dal server', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ error: { code: 'invalid', message: 'no' } }), { status: 422 }),
      ),
    );
    await expect(api.previewInvite('z')).rejects.toMatchObject({ status: 422, code: 'invalid', message: 'no' });
  });

  it('senza token non manda Authorization', async () => {
    vi.mocked(readToken).mockResolvedValueOnce(null);
    await api.health();
    const init = vi.mocked(fetch).mock.calls[0]?.[1];
    expect((init?.headers as Headers).has('Authorization')).toBe(false);
  });

  it('401 cancella il token', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ error: { code: 'unauthenticated', message: 'Nessuno è entrato.' } }), { status: 401 })),
    );
    await expect(api.getSession()).rejects.toBeInstanceOf(ApiError);
    expect(clearToken).toHaveBeenCalled();
  });
});

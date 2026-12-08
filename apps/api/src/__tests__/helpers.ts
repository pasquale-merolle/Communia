import type { createApp } from '../app';

export async function openSession(
  app: ReturnType<typeof createApp>,
  input: {
    code: string;
    name: string;
    place?: string;
    about?: string;
    role?: 'membro' | 'referente';
  },
) {
  const created = await app.request('/v1/session', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      inviteCode: input.code,
      name: input.name,
      place: input.place ?? 'Savigno',
      about: input.about ?? 'Orto e pane',
      lat: null,
      lng: null,
    }),
  });
  const body = (await created.json()) as {
    token: string;
    activeCommunityId: string;
    roleRequired: boolean;
  };
  const headers = { authorization: `Bearer ${body.token}`, 'content-type': 'application/json' };
  if (input.role) {
    await app.request('/v1/memberships/role', {
      method: 'POST',
      headers,
      body: JSON.stringify({ communityId: body.activeCommunityId, role: input.role }),
    });
  }
  return { token: body.token, activeCommunityId: body.activeCommunityId, headers };
}

export async function bootstrapInvite(app: ReturnType<typeof createApp>, secret: string) {
  const minted = await app.request('/v1/invites/bootstrap', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'X-Communia-Bootstrap': secret },
    body: '{}',
  });
  return (await minted.json()) as { code: string };
}
import {
  COMUNITA_ORIGINALE_ID,
  COMUNITA_ORIGINALE_NOME,
  filtraAvvisiPerLista,
  haRuolo,
  membershipFor,
} from '@communia/domain';
import {
  aMembroScambio,
  toPersonaPubblica,
  toPersonaSessione,
} from '@communia/domain';
import { eq } from 'drizzle-orm';

import type { Db } from './app';
import {
  rowToCommunity,
  rowToMembership,
  rowToPerson,
} from './map';
import * as schema from './schema';

export async function ensureOriginCommunity(db: Db) {
  const existing = await db
    .select()
    .from(schema.communities)
    .where(eq(schema.communities.id, COMUNITA_ORIGINALE_ID))
    .limit(1);
  if (existing[0]) return rowToCommunity(existing[0]);
  await db.insert(schema.communities).values({
    id: COMUNITA_ORIGINALE_ID,
    name: COMUNITA_ORIGINALE_NOME,
  });
  return { id: COMUNITA_ORIGINALE_ID, name: COMUNITA_ORIGINALE_NOME };
}

export async function communityById(db: Db, id: string) {
  const rows = await db.select().from(schema.communities).where(eq(schema.communities.id, id)).limit(1);
  return rows[0] ? rowToCommunity(rows[0]) : null;
}

export async function personRecord(db: Db, id: string) {
  const rows = await db.select().from(schema.people).where(eq(schema.people.id, id)).limit(1);
  return rows[0] ? rowToPerson(rows[0]) : null;
}

export async function membershipsForPerson(db: Db, personId: string) {
  const rows = await db.select().from(schema.memberships).where(eq(schema.memberships.personId, personId));
  return rows.map(rowToMembership);
}

export async function membershipRow(db: Db, personId: string, communityId: string) {
  const rows = await db
    .select()
    .from(schema.memberships)
    .where(eq(schema.memberships.personId, personId));
  const match = rows.find((row) => row.communityId === communityId);
  return match ? rowToMembership(match) : null;
}

export async function buildSessionJson(db: Db, personId: string, activeCommunityId: string | null) {
  const person = await personRecord(db, personId);
  if (!person) return null;
  const memberships = await membershipsForPerson(db, personId);
  const communities = await db.select().from(schema.communities);
  const communityNames = new Map(communities.map((row) => [row.id, row.name]));
  const activeId = activeCommunityId ?? memberships[0]?.communityId ?? null;
  const activeMembership = activeId ? membershipFor(memberships, personId, activeId) : undefined;
  const me =
    activeMembership != null
      ? toPersonaSessione(person, activeMembership)
      : {
          id: person.id,
          name: person.name,
          place: '',
          lat: null,
          lng: null,
          about: person.about,
          photo: person.photo,
          memberKind: person.memberKind,
          reputation: 0,
          feedbackCount: 0,
          hoursGiven: 0,
          hoursReceived: 0,
          joined: '',
          introSeen: person.introSeen,
        };
  return {
    me,
    memberships: memberships.map((item) => ({
      communityId: item.communityId,
      communityName: communityNames.get(item.communityId) ?? '',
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
    roleRequired: activeMembership != null && !haRuolo(activeMembership),
  };
}

export async function membriScambioInCommunity(db: Db, communityId: string) {
  const rows = await db.select().from(schema.memberships).where(eq(schema.memberships.communityId, communityId));
  const people = await db.select().from(schema.people);
  const byId = new Map(people.map((row) => [row.id, rowToPerson(row)]));
  return rows
    .map((row) => {
      const person = byId.get(row.personId);
      if (!person) return null;
      return aMembroScambio(person, rowToMembership(row));
    })
    .filter((item): item is NonNullable<typeof item> => item != null);
}

export async function personePubblicheInCommunity(db: Db, communityId: string) {
  const rows = await db.select().from(schema.memberships).where(eq(schema.memberships.communityId, communityId));
  const people = await db.select().from(schema.people);
  const byId = new Map(people.map((row) => [row.id, rowToPerson(row)]));
  return rows
    .filter((row) => row.role != null)
    .map((row) => {
      const person = byId.get(row.personId);
      if (!person) return null;
      return toPersonaPubblica(person, rowToMembership(row));
    })
    .filter((item): item is NonNullable<typeof item> => item != null);
}

export { filtraAvvisiPerLista };
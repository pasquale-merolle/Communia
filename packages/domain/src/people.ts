import type { PersonaPubblica, PersonaSessione } from './apiContract';
import type { Membership, Person } from './types';

export function toPersonaPubblica(person: Person, membership: Membership): PersonaPubblica {
  return {
    id: person.id,
    name: person.name,
    place: membership.place,
    lat: membership.lat,
    lng: membership.lng,
    about: person.about,
    photo: person.photo,
    memberKind: person.memberKind,
    reputation: membership.reputation,
    feedbackCount: membership.feedbackCount,
    hoursGiven: membership.hoursGiven,
    hoursReceived: membership.hoursReceived,
    joined: membership.joined,
  };
}

export function toPersonaSessione(person: Person, membership: Membership): PersonaSessione {
  return { ...toPersonaPubblica(person, membership), introSeen: person.introSeen };
}

export function applyPatchPersona(
  person: Person,
  patch: {
    about?: string;
    photo?: string;
    introSeen?: boolean;
    memberKind?: Person['memberKind'];
  },
): Person {
  const next = { ...person };
  if (patch.about !== undefined) next.about = patch.about.trim();
  if (patch.photo !== undefined) next.photo = patch.photo.trim();
  if (patch.introSeen === true) next.introSeen = true;
  if (patch.memberKind !== undefined) next.memberKind = patch.memberKind;
  return next;
}

export function applyPatchAppartenenza(
  membership: Membership,
  patch: {
    place?: string;
    lat?: number | null;
    lng?: number | null;
  },
): Membership {
  const next = { ...membership };
  if (patch.place !== undefined) next.place = patch.place.trim();
  if (patch.lat !== undefined) next.lat = patch.lat;
  if (patch.lng !== undefined) next.lng = patch.lng;
  return next;
}

export function aMembroScambio(person: Person, membership: Membership) {
  return {
    id: person.id,
    name: person.name,
    reputation: membership.reputation,
    feedbackCount: membership.feedbackCount,
    hoursGiven: membership.hoursGiven,
    hoursReceived: membership.hoursReceived,
  };
}
import type { PersonaPubblica, PersonaSessione } from './apiContract';
import type { Person } from './types';

export function toPersonaPubblica(person: Person): PersonaPubblica {
  return {
    id: person.id,
    name: person.name,
    place: person.place,
    lat: person.lat,
    lng: person.lng,
    about: person.about,
    photo: person.photo,
    memberKind: person.memberKind,
    reputation: person.reputation,
    feedbackCount: person.feedbackCount,
    hoursGiven: person.hoursGiven,
    hoursReceived: person.hoursReceived,
    joined: person.joined,
  };
}

export function toPersonaSessione(person: Person): PersonaSessione {
  return { ...toPersonaPubblica(person), introSeen: person.introSeen };
}

export function applyPatchPersona(
  person: Person,
  patch: {
    place?: string;
    about?: string;
    lat?: number | null;
    lng?: number | null;
    photo?: string;
    introSeen?: boolean;
    memberKind?: Person['memberKind'];
  },
): Person {
  const next = { ...person };
  if (patch.place !== undefined) next.place = patch.place.trim();
  if (patch.about !== undefined) next.about = patch.about.trim();
  if (patch.lat !== undefined) next.lat = patch.lat;
  if (patch.lng !== undefined) next.lng = patch.lng;
  if (patch.photo !== undefined) next.photo = patch.photo.trim();
  if (patch.introSeen === true) next.introSeen = true;
  if (patch.memberKind !== undefined) next.memberKind = patch.memberKind;
  return next;
}

import type { Community, CommunityRole, Membership, Person } from './types';

export const COMUNITA_ORIGINALE_ID = 'ca-bortolani';
export const COMUNITA_ORIGINALE_NOME = 'Ca Bortolani · Valsamoggia';

export const messaggiComunita = {
  nomeVuoto: 'Scrivi un nome per la comunità.',
  soloReferente: 'Solo un referente può creare una comunità.',
  giaInComunita: (nome: string) =>
    `Hai già un’appartenenza in ${nome}. Cambia comunità dal menu.`,
  invitoGiaUsato: 'Questo codice non può essere usato di nuovo. Chiedi un invito nuovo.',
  invitoNonValido: 'Il codice non corrisponde a nessuno. Chiedi un link nuovo.',
  ruoloMancante: 'Scegli un ruolo per entrare in questa comunità.',
  ruoloNonValido: 'Ruolo non valido.',
  comunitaSconosciuta: 'Questa comunità non c’è.',
  appartenenzaSconosciuta: 'Non fai parte di questa comunità.',
  nessunaComunitaAttiva: 'Nessuna comunità attiva.',
} as const;

export function validaNomeComunita(name: string): { ok: true } | { ok: false; reason: string } {
  if (name.trim().length === 0) return { ok: false, reason: messaggiComunita.nomeVuoto };
  return { ok: true };
}

export function validaRuolo(role: string): { ok: true; role: CommunityRole } | { ok: false; reason: string } {
  if (role === 'membro' || role === 'referente') return { ok: true, role };
  return { ok: false, reason: messaggiComunita.ruoloNonValido };
}

export function membershipFor(
  memberships: Membership[],
  personId: string,
  communityId: string,
): Membership | undefined {
  return memberships.find((item) => item.personId === personId && item.communityId === communityId);
}

export function haRuolo(membership: Membership | undefined): membership is Membership & { role: CommunityRole } {
  return membership != null && membership.role != null;
}

export function puoCreareComunita(membership: Membership | undefined): boolean {
  return haRuolo(membership) && membership.role === 'referente';
}

export function nuovaMembershipVuota(input: {
  id: string;
  personId: string;
  communityId: string;
  place: string;
  lat: number | null;
  lng: number | null;
  joined: string;
}): Membership {
  return {
    id: input.id,
    personId: input.personId,
    communityId: input.communityId,
    role: null,
    place: input.place.trim(),
    lat: input.lat,
    lng: input.lng,
    reputation: 0,
    feedbackCount: 0,
    hoursGiven: 0,
    hoursReceived: 0,
    joined: input.joined,
  };
}

export function creaComunitaConReferente(input: {
  communityId: string;
  name: string;
  personId: string;
  membershipId: string;
  place: string;
  lat: number | null;
  lng: number | null;
  joined: string;
}): { community: Community; membership: Membership } {
  const check = validaNomeComunita(input.name);
  if (!check.ok) throw new Error(check.reason);
  return {
    community: { id: input.communityId, name: input.name.trim() },
    membership: {
      id: input.membershipId,
      personId: input.personId,
      communityId: input.communityId,
      role: 'referente',
      place: input.place.trim(),
      lat: input.lat,
      lng: input.lng,
      reputation: 0,
      feedbackCount: 0,
      hoursGiven: 0,
      hoursReceived: 0,
      joined: input.joined,
    },
  };
}

export function filtraPerComunita<T extends { communityId: string }>(items: T[], communityId: string): T[] {
  return items.filter((item) => item.communityId === communityId);
}

export function filtraAvvisiPerLista(
  alerts: import('./types').Alert[],
  activeCommunityId: string,
): import('./types').Alert[] {
  return alerts.filter(
    (alert) => alert.kind === 'pending_invite' || alert.communityId === activeCommunityId,
  );
}

export function contaAvvisiNonLetti(
  alerts: import('./types').Alert[],
  activeCommunityId: string,
): number {
  return filtraAvvisiPerLista(alerts, activeCommunityId).filter((alert) => !alert.read).length;
}
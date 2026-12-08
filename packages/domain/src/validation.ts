export type Result = { ok: true } | { ok: false; reason: string };

export const messaggi = {
  invitoNonValido: 'Il codice non corrisponde a nessuno. Chiedi un link nuovo.',
  invitoGiaUsato: 'Questo codice non può essere usato di nuovo. Chiedi un invito nuovo.',
  nome: 'Scrivi il tuo nome.',
  paese: 'Scrivi il paese o la frazione.',
  aboutJoin: 'Scrivi due righe su cosa ti va di scambiare.',
  aboutProfilo: 'Scrivi due righe.',
  nessuno: 'Nessuno è entrato.',
  rete: 'Non riesco a raggiungere la comunità. Restano i dati su questo dispositivo.',
} as const;

export function normalizeInviteCode(code: string): string {
  return code.trim().toLowerCase();
}

export function validaIngresso(input: { name: string; place: string; about: string }): Result {
  if (input.name.trim().length < 2) return { ok: false, reason: messaggi.nome };
  if (input.place.trim().length < 2) return { ok: false, reason: messaggi.paese };
  if (input.about.trim().length < 2) return { ok: false, reason: messaggi.aboutJoin };
  return { ok: true };
}

export function validaProfilo(input: { place: string; about: string }): Result {
  if (input.place.trim().length < 2) return { ok: false, reason: messaggi.paese };
  if (input.about.trim().length < 2) return { ok: false, reason: messaggi.aboutProfilo };
  return { ok: true };
}

export const memberKindValues = ['persona', 'associazione', 'impresa', 'gruppo'] as const;

export function validaMemberKind(value: string | undefined): Result {
  if (value == null) return { ok: true };
  if (!(memberKindValues as readonly string[]).includes(value)) {
    return { ok: false, reason: messaggi.paese };
  }
  return { ok: true };
}

export function validaPunto(lat: number | null | undefined, lng: number | null | undefined): Result {
  if (lat == null && lng == null) return { ok: true };
  if (lat == null || lng == null) return { ok: false, reason: messaggi.paese };
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return { ok: false, reason: messaggi.paese };
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return { ok: false, reason: messaggi.paese };
  return { ok: true };
}

const template = `{lead}
È un invito personale: usalo tu e non inoltrarlo. Vale per una sola persona.

Il tuo codice: {codice}

Dal telefono: apri Communia e inserisci il codice all’ingresso.

Dal computer: apri {webUrl}

Se il codice non funziona, chiedi un invito nuovo a chi te l’ha mandato.`;

function leadSenzaInvitante(communityName: string): string {
  return `Ti invitano in ${communityName}, su Communia.`;
}

function leadConInvitante(inviterName: string, communityName: string): string {
  return `${inviterName} ti invita in ${communityName}, su Communia.`;
}

export function webUrlPerInvito(webOrigin: string, code: string): string {
  const origin = webOrigin.replace(/\/$/, '');
  return `${origin}/onboarding?codice=${encodeURIComponent(code)}`;
}

export function composeShareText(input: {
  code: string;
  webUrl: string;
  communityName: string;
  inviterName?: string;
}): string {
  const lead = input.inviterName
    ? leadConInvitante(input.inviterName, input.communityName)
    : leadSenzaInvitante(input.communityName);
  return template
    .replace('{lead}', lead)
    .replaceAll('{codice}', input.code)
    .replaceAll('{webUrl}', input.webUrl);
}
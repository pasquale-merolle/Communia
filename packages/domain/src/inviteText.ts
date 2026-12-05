const template = `Ti invito in Communia. È una comunità su invito: questo codice è personale, usalo tu e non inoltrarlo. Vale per una sola persona.

Il tuo codice: {codice}

Dal telefono: installa Communia. All’ingresso scegli «Ho un invito» e scrivi il codice.

Dal computer: apri {webUrl}

Se il codice non funziona, chiedi un invito nuovo a chi te l’ha mandato.`;

export function webUrlPerInvito(webOrigin: string, code: string): string {
  const origin = webOrigin.replace(/\/$/, '');
  return `${origin}/onboarding?codice=${encodeURIComponent(code)}`;
}

export function composeShareText(input: {
  code: string;
  webUrl: string;
  inviterName?: string;
}): string {
  const lines = template.split('\n');
  if (input.inviterName) {
    lines[0] = `Ti invita ${input.inviterName} in Communia. È una comunità su invito: questo codice è personale, usalo tu e non inoltrarlo. Vale per una sola persona.`;
  }
  return lines.join('\n').replaceAll('{codice}', input.code).replaceAll('{webUrl}', input.webUrl);
}

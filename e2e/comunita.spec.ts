import { expect, test, type Page } from '@playwright/test';

const ORIGINE = 'Ca Bortolani · Valsamoggia';

test.describe('comunità', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  async function waitBoard(page: Page) {
    await page.waitForFunction(() => Boolean(localStorage.getItem('communia-v1')));
  }

  async function setSessionUser(page: Page, userId: string, introSeen: boolean) {
    await page.goto('/');
    await waitBoard(page);
    await page.evaluate(
      ({ uid, seen }) => {
        const raw = localStorage.getItem('communia-v1');
        if (!raw) throw new Error('manca la board');
        const board = JSON.parse(raw) as {
          sessionUserId: string | null;
          activeCommunityId: string | null;
          people: { id: string; introSeen: boolean }[];
        };
        board.sessionUserId = uid;
        board.activeCommunityId = 'ca-bortolani';
        const person = board.people.find((item) => item.id === uid);
        if (!person) throw new Error(`manca ${uid}`);
        person.introSeen = seen;
        localStorage.setItem('communia-v1', JSON.stringify(board));
      },
      { uid: userId, seen: introSeen },
    );
    await page.reload();
    await page.goto('/bacheca');
  }

  async function entraNuovaPersona(page: Page) {
    await page.goto('/onboarding?codice=marta-ca-bortolani');
    await expect(page.getByText('Entra con un invito')).toBeVisible();
    await expect(page.getByText(`Invito per ${ORIGINE}`, { exact: false })).toBeVisible();
    await page.getByLabel('Nome').fill('Nora');
    await page.getByLabel('Dove abiti').fill('Savigno');
    await page.getByLabel('Cosa ti va di scambiare').fill('Orto');
    await page.getByRole('button', { name: 'Continua' }).click();
    await expect(page.getByText(`Come entri in ${ORIGINE}?`)).toBeVisible();
    await expect(page.getByRole('button', { name: `Entra in ${ORIGINE}` })).toBeVisible();
    await page.getByText('Membro', { exact: true }).click();
    await page.getByRole('button', { name: `Entra in ${ORIGINE}` }).click();
  }

  test('primo ingresso: Continua poi scelta ruolo, niente ruolo silenzioso', async ({ page }) => {
    await entraNuovaPersona(page);
    await expect(page.getByRole('heading', { name: 'Casa' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Bacheca' })).toHaveCount(0);
  });

  test('scelta ruolo: senza chip il primario è disabilitato', async ({ page }) => {
    await page.goto('/onboarding?codice=marta-ca-bortolani');
    await page.getByLabel('Nome').fill('Nora');
    await page.getByLabel('Dove abiti').fill('Savigno');
    await page.getByLabel('Cosa ti va di scambiare').fill('Orto');
    await page.getByRole('button', { name: 'Continua' }).click();
    await expect(page.getByText(`Come entri in ${ORIGINE}?`)).toBeVisible();
    await expect(page.getByRole('button', { name: `Entra in ${ORIGINE}` })).toBeDisabled();
  });

  test('referente crea comunità vuota; membro non vede il flusso', async ({ page }) => {
    await setSessionUser(page, 'luigi', true);
    await page.goto('/comunita-nuova');
    await expect(page.getByText('Nuova comunità', { exact: true }).first()).toBeVisible();
    await page.getByLabel('Nome della comunità').fill('Comunità di prova');
    await page.getByRole('button', { name: 'Crea la comunità' }).click();
    await expect(page.getByRole('button', { name: 'Inserisci un annuncio' })).toBeVisible();
    await expect(page.getByText('Comunità di prova', { exact: false })).toBeVisible();
    await expect(page.getByText('Cavolo nero', { exact: false })).toHaveCount(0);

    await setSessionUser(page, 'marta', true);
    await page.goto('/comunita-nuova');
    await expect(page).toHaveURL(/\/bacheca/);
  });

  test('nome comunità vuoto in creazione', async ({ page }) => {
    await setSessionUser(page, 'luigi', true);
    await page.goto('/comunita-nuova');
    await page.getByRole('button', { name: 'Crea la comunità' }).click();
    await expect(page.getByText('Scrivi un nome per la comunità.')).toBeVisible();
  });

  test('invito nomina la comunità attiva di chi invita', async ({ page }) => {
    await setSessionUser(page, 'marta', true);
    await page.goto('/invita');
    await expect(page.getByText(`Manda questo invito per ${ORIGINE}`, { exact: false })).toBeVisible();
  });

  test('codice non valido alla porta', async ({ page }) => {
    await setSessionUser(page, 'marta', true);
    await page.goto('/');
    await page.getByLabel('Codice invito').fill('codice-che-non-esiste');
    await page.getByRole('button', { name: 'Entra con l’invito' }).click();
    await expect(
      page.getByText('Il codice non corrisponde a nessuno', { exact: false }).first(),
    ).toBeVisible();
  });

  test('secondo invito: avviso, Accetta e scelta ruolo senza ripetere onboarding', async ({ page }) => {
    await setSessionUser(page, 'luigi', true);
    await page.goto('/comunita-nuova');
    await page.getByLabel('Nome della comunità').fill('Altra valle');
    await page.getByRole('button', { name: 'Crea la comunità' }).click();
    const inviteCode = await page.evaluate(() => {
      const board = JSON.parse(localStorage.getItem('communia-v1') ?? '{}') as {
        communities: { id: string; name: string }[];
        activeCommunityId: string;
        sessionUserId: string;
      };
      const community = board.communities.find((item) => item.name === 'Altra valle');
      if (!community) throw new Error('comunità Altra valle non trovata');
      const code = 'invito-altra-valle-e2e';
      const invites = JSON.parse(localStorage.getItem('communia-invites-v1') ?? '[]') as {
        code: string;
        communityId: string;
        inviterId: string | null;
        usedAt: string | null;
      }[];
      invites.push({
        code,
        communityId: community.id,
        inviterId: board.sessionUserId,
        usedAt: null,
      });
      localStorage.setItem('communia-invites-v1', JSON.stringify(invites));
      return code;
    });

    await setSessionUser(page, 'marta', true);
    await page.goto('/');
    await page.getByLabel('Codice invito').fill(inviteCode);
    await page.getByRole('button', { name: 'Entra con l’invito' }).click();
    await expect(page.getByText('Invito registrato')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText('Altra valle', { exact: false })).toBeVisible();
    await page.getByRole('button', { name: 'Vai agli avvisi' }).click();
    await expect(page.getByText('Invito in Altra valle')).toBeVisible();
    await page.getByRole('button', { name: 'Accetta' }).click();
    await expect(page.getByText('Come entri in Altra valle?')).toBeVisible();
    await expect(page.getByLabel('Nome')).toHaveCount(0);
    await page.getByText('Membro', { exact: true }).click();
    await page.getByRole('button', { name: 'Entra in Altra valle' }).click();
    await expect(page.getByRole('heading', { name: 'Casa' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Inserisci un annuncio' })).toBeVisible();
  });

  test('segna letto su invito non equivale ad accettare', async ({ page }) => {
    await page.goto('/');
    await waitBoard(page);
    await page.evaluate(() => {
      const raw = localStorage.getItem('communia-v1');
      if (!raw) throw new Error('manca board');
      const board = JSON.parse(raw) as Record<string, unknown>;
      board.sessionUserId = 'marta';
      board.activeCommunityId = 'ca-bortolani';
      const marta = (board.people as { id: string; introSeen: boolean }[]).find((p) => p.id === 'marta');
      if (marta) marta.introSeen = true;
      board.communities = [
        ...(board.communities as { id: string; name: string }[]),
        { id: 'altra-seed', name: 'Comunità remota' },
      ];
      board.alerts = [
        {
          id: 'avviso-test',
          userId: 'marta',
          at: '2026-01-02T00:00:00.000Z',
          read: false,
          body: 'Luigi ti invita. Accetta per entrare solo in questa comunità.',
          href: '/scelta-ruolo?comunita=altra-seed',
          kind: 'pending_invite',
          communityId: 'altra-seed',
          inviteId: 'codice-remoto',
        },
      ];
      localStorage.setItem('communia-invites-v1', JSON.stringify([
        {
          code: 'codice-remoto',
          communityId: 'altra-seed',
          inviterId: 'luigi',
          usedAt: null,
        },
      ]));
      localStorage.setItem('communia-v1', JSON.stringify(board));
    });
    await page.goto('/avvisi');
    await expect(page.getByText('Invito in Comunità remota')).toBeVisible();
    await page.getByText('Invito in Comunità remota').click();
    await expect(page.getByText('Letto')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Accetta' })).toBeVisible();
  });

  test('switch comunità porta in bacheca con contenuti giusti', async ({ page }) => {
    await page.goto('/');
    await waitBoard(page);
    await page.evaluate(() => {
      const raw = localStorage.getItem('communia-v1');
      if (!raw) throw new Error('manca board');
      const board = JSON.parse(raw) as Record<string, unknown>;
      board.sessionUserId = 'marta';
      board.activeCommunityId = 'ca-bortolani';
      const marta = (board.people as { id: string; introSeen: boolean }[]).find((p) => p.id === 'marta');
      if (marta) marta.introSeen = true;
      board.communities = [
        ...(board.communities as { id: string; name: string }[]),
        { id: 'seconda', name: 'Seconda casa' },
      ];
      const memberships = board.memberships as { personId: string; communityId: string; role: string }[];
      board.memberships = [
        ...memberships,
        {
          id: 'mbr-marta-2',
          personId: 'marta',
          communityId: 'seconda',
          role: 'membro',
          place: 'Savigno',
          lat: null,
          lng: null,
          reputation: 0,
          feedbackCount: 0,
          hoursGiven: 0,
          hoursReceived: 0,
          joined: '2026-02-01',
        },
      ];
      localStorage.setItem('communia-v1', JSON.stringify(board));
    });
    await page.reload();
    await page.goto('/bacheca');
    await expect(page.getByText('Cavolo nero', { exact: false }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Il tuo menu' }).click();
    await expect(page.getByRole('button', { name: 'Seconda casa' })).toBeVisible();
    await expect(page.getByText('Attiva')).toBeVisible();
    await page.evaluate(() => {
      const raw = localStorage.getItem('communia-v1');
      if (!raw) throw new Error('manca board');
      const board = JSON.parse(raw) as { activeCommunityId: string };
      board.activeCommunityId = 'seconda';
      localStorage.setItem('communia-v1', JSON.stringify(board));
    });
    await page.reload();
    await page.goto('/bacheca');
    await expect(page.getByText('Cavolo nero', { exact: false })).toHaveCount(0);
  });

  test('badge invito pendente con altra comunità attiva', async ({ page }) => {
    await page.goto('/');
    await waitBoard(page);
    await page.evaluate(() => {
      const raw = localStorage.getItem('communia-v1');
      if (!raw) throw new Error('manca board');
      const board = JSON.parse(raw) as Record<string, unknown>;
      board.sessionUserId = 'marta';
      board.activeCommunityId = 'ca-bortolani';
      const marta = (board.people as { id: string; introSeen: boolean }[]).find((p) => p.id === 'marta');
      if (marta) marta.introSeen = true;
      const cleared = (board.alerts as { userId: string; read: boolean }[]).map((item) =>
        item.userId === 'marta' ? { ...item, read: true } : item,
      );
      board.alerts = [
        ...cleared,
        {
          id: 'avviso-badge',
          userId: 'marta',
          at: '2026-01-03T00:00:00.000Z',
          read: false,
          body: 'Invito',
          href: '/avvisi',
          kind: 'pending_invite',
          communityId: 'altra-badge',
          inviteId: 'x',
        },
      ];
      localStorage.setItem('communia-v1', JSON.stringify(board));
    });
    await page.goto('/bacheca');
    await expect(page.getByRole('button', { name: /1 avviso non letto/ })).toBeVisible();
  });

  test('seme: comunità originale leggibile', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(ORIGINE, { exact: false })).toBeVisible();
  });
});
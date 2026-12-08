import { expect, test, type Page } from '@playwright/test';

test.describe('introduzione', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  async function waitBoard(page: Page) {
    await page.waitForFunction(() => Boolean(localStorage.getItem('communia-v1')));
  }

  async function setSession(page: Page, introSeen: boolean) {
    await page.goto('/');
    await waitBoard(page);
    await page.evaluate((seen) => {
      const raw = localStorage.getItem('communia-v1');
      if (!raw) throw new Error('manca la board');
      const board = JSON.parse(raw) as {
        sessionUserId: string | null;
        activeCommunityId: string | null;
        people: { id: string; introSeen: boolean }[];
      };
      board.sessionUserId = 'marta';
      board.activeCommunityId = 'ca-bortolani';
      const marta = board.people.find((person) => person.id === 'marta');
      if (!marta) throw new Error('manca marta');
      marta.introSeen = seen;
      localStorage.setItem('communia-v1', JSON.stringify(board));
    }, introSeen);
    await page.reload();
    await page.goto('/bacheca');
  }

  async function enterWithInvite(page: Page) {
    await page.goto('/onboarding?codice=marta-ca-bortolani');
    await expect(page.getByText('Entra con un invito')).toBeVisible();
    await page.getByLabel('Nome').fill('Nora');
    await page.getByLabel('Dove abiti').fill('Savigno');
    await page.getByLabel('Cosa ti va di scambiare').fill('Orto');
    await page.getByRole('button', { name: 'Continua' }).click();
    await page.getByText('Membro', { exact: true }).click();
    await page.getByRole('button', { name: /Entra in Ca Bortolani/ }).click();
    await expect(page.getByRole('heading', { name: 'Casa' })).toBeVisible();
  }

  async function expectNoChrome(page: Page) {
    await expect(page.getByRole('button', { name: 'Bacheca' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Mappa' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Il tuo menu' })).toHaveCount(0);
  }

  test('prima volta: quattro passi, testi Figma, telaio proprio, Avanti non marca, Salta va in bacheca', async ({
    page,
  }) => {
    await enterWithInvite(page);
    await expectNoChrome(page);
    await expect(page.getByText("Communia nasce intorno a Ca' Bortolani", { exact: false })).toBeVisible();
    await expect(page.getByText('è uno spazio per vicini', { exact: false })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Avanti' })).toBeVisible();
    await expect(page.getByText('Salta')).toBeVisible();

    await page.getByRole('button', { name: 'Avanti' }).click();
    await expect(page.getByRole('heading', { name: 'Dono' })).toBeVisible();
    await expect(page.getByText('quando dai tempo il tuo saldo sale', { exact: false })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Casa' })).toBeVisible();

    await page.getByRole('button', { name: 'Avanti' }).click();
    await page.getByRole('button', { name: 'Avanti' }).click();
    await expect(page.getByRole('heading', { name: 'Ritrovo' })).toBeVisible();
    await expect(page.getByText('quattro angoli dello stesso posto', { exact: false })).toBeVisible();
    await expect(page.locator('text=bacheca').first()).toBeVisible();
    await expect(page.locator('text=mappa').first()).toBeVisible();
    await expect(page.locator('text=calendario').first()).toBeVisible();
    await expect(page.locator('text=enciclopedia').first()).toBeVisible();

    await page.getByRole('button', { name: 'Avanti' }).click();
    await expect(page.getByRole('heading', { name: 'Fiducia' })).toBeVisible();
    await expect(page.getByText('si sceglie persona per persona', { exact: false })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Entra in comunità' })).toBeVisible();

    await page.getByText('Salta').click({ noWaitAfter: true });
    await page.goto('/bacheca');
    await expect(page.getByRole('button', { name: 'Inserisci un annuncio' })).toBeVisible();
    await page.goto('/bacheca');
    await expect(page.getByRole('heading', { name: 'Casa' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Inserisci un annuncio' })).toBeVisible();
  });

  test('già vista: ingresso in bacheca, niente lampo intro', async ({ page }) => {
    await setSession(page, true);
    await expect(page.getByRole('button', { name: 'Inserisci un annuncio' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Casa' })).toHaveCount(0);
    await page.goto('/onboarding');
    await expect(page.getByRole('button', { name: 'Inserisci un annuncio' })).toBeVisible();
    await expect(page.getByText('Sei già dentro')).toHaveCount(0);
  });

  test('rilettura: da profilo, il segno resta, Salta e Torna al profilo tornano al profilo', async ({
    page,
  }) => {
    const rivedi = page.getByRole('link', { name: 'Rivedi l’introduzione' }).locator('visible=true');
    await setSession(page, true);
    await page.goto('/profilo');
    await expect(rivedi).toBeVisible();
    await rivedi.click();
    await expect(page.getByRole('heading', { name: 'Casa' })).toBeVisible();
    await expectNoChrome(page);
    await expect(page.getByRole('button', { name: 'Avanti' })).toBeVisible();

    await page.getByRole('button', { name: 'Avanti' }).click();
    await page.getByRole('button', { name: 'Avanti' }).click();
    await page.getByRole('button', { name: 'Avanti' }).click();
    await expect(page.getByRole('button', { name: 'Torna al profilo' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Entra in comunità' })).toHaveCount(0);

    await page.getByText('Salta').click({ noWaitAfter: true });
    await page.goto('/profilo');
    await expect(rivedi).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Marta Ferri' }).locator('visible=true')).toBeVisible();

    await rivedi.click();
    await page.getByRole('button', { name: 'Avanti' }).click();
    await page.getByRole('button', { name: 'Avanti' }).click();
    await page.getByRole('button', { name: 'Avanti' }).click();
    await page.getByRole('button', { name: 'Torna al profilo' }).click();
    await expect(rivedi).toBeVisible();

    await page.goto('/bacheca');
    await expect(page.getByRole('heading', { name: 'Casa' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Inserisci un annuncio' })).toBeVisible();
  });
});

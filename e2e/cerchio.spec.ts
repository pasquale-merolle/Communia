import { expect, test, type Page } from '@playwright/test';

const NOTICE_ID = 'n-cavolo';
const NOTICE_TITLE = 'Cavolo nero e porri di questa settimana';
const SUMMARY =
  'Davide è passato e ha preso il cavolo e i porri. Ci siamo salutati al cancello.';

test.describe('cerchio', () => {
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
  }

  async function readConfirmedCount(page: Page) {
    await page.goto('/scambio-concluso');
    await expect(
      page.getByText('Questo è il numero degli scambi confermati nella comunità', { exact: false }),
    ).toBeVisible();
    const big = page.locator('[class*="text-5xl"]').first();
    await expect(big).toBeVisible();
    const text = (await big.textContent())?.trim() ?? '';
    const count = Number(text);
    if (Number.isNaN(count)) throw new Error(`conteggio non numerico: ${text}`);
    return count;
  }

  test('proposta, conferma e annuncio chiuso in bacheca', async ({ page }) => {
    await setSessionUser(page, 'marta', true);
    const before = await readConfirmedCount(page);

    await page.goto(`/annuncio/${NOTICE_ID}`);
    await expect(page.getByRole('button', { name: 'Chiudi il cerchio' })).toBeVisible();
    await page.getByRole('button', { name: 'Chiudi il cerchio' }).click();
    await expect(page.getByRole('button', { name: 'Proponi lo scambio' })).toBeVisible();

    await page.getByText('Davide Fabbri', { exact: true }).click();
    await page.getByLabel('Che cosa è successo').fill(SUMMARY);
    await page.getByRole('radio', { name: '4' }).click();
    await page.getByRole('button', { name: 'Proponi lo scambio' }).click();

    await expect(
      page.getByText('Questo è il numero degli scambi confermati nella comunità', { exact: false }),
    ).toBeVisible();
    const afterPropose = Number((await page.locator('[class*="text-5xl"]').first().textContent())?.trim());
    expect(afterPropose).toBe(before);

    await expect(page.getByRole('heading', { name: 'In attesa' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Ritira' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Da confermare' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Conferma' })).toHaveCount(0);

    await setSessionUser(page, 'davide', true);
    await page.goto('/scambio-concluso');
    await expect(page.getByRole('heading', { name: 'Da confermare' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Conferma' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'In attesa' })).toHaveCount(0);

    const beforeConfirm = Number((await page.locator('[class*="text-5xl"]').first().textContent())?.trim());
    expect(beforeConfirm).toBe(before);

    await page.getByRole('button', { name: 'Conferma' }).click();
    await expect(page.locator('[class*="text-5xl"]').first()).toHaveText(String(before + 1));

    await page.goto('/bacheca');
    await expect(page.getByRole('heading', { name: 'Cerchi chiusi' })).toBeVisible();
    const closedSection = page.getByRole('heading', { name: 'Cerchi chiusi' }).locator('..');
    await expect(closedSection.getByText(NOTICE_TITLE, { exact: false })).toBeVisible();
    await expect(closedSection.getByText(SUMMARY, { exact: false })).toBeVisible();

    await expect(page.getByText(NOTICE_TITLE, { exact: false })).toHaveCount(1);

    await setSessionUser(page, 'marta', true);
    await page.goto('/scambio-concluso');
    await expect(page.getByRole('button', { name: 'Conferma' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'In attesa' })).toHaveCount(0);
  });
});
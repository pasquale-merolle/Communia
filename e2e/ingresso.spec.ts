import { expect, test } from '@playwright/test';

test('la porta chiede un invito', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Questa comunità è su invito')).toBeVisible();
  await expect(page.getByText('Non c’è un’iscrizione aperta né un profilo di prova')).toBeVisible();
});

test('onboarding senza codice', async ({ page }) => {
  await page.goto('/onboarding');
  await expect(page.getByText('Manca l’invito')).toBeVisible();
});

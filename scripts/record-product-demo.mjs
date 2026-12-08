/**
 * Registra un walkthrough web (1280×800) e salva communia-demo.webm nella root.
 * Usa il seme locale, senza API.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outFile = path.join(root, 'communia-demo.webm');
const baseURL = 'http://localhost:8081';

function waitForUrl(url, timeoutMs = 180_000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      http
        .get(url, (res) => {
          res.resume();
          if (res.statusCode && res.statusCode < 500) resolve();
          else if (Date.now() - started > timeoutMs) reject(new Error('timeout server'));
          else setTimeout(tick, 500);
        })
        .on('error', () => {
          if (Date.now() - started > timeoutMs) reject(new Error('timeout server'));
          else setTimeout(tick, 500);
        });
    };
    tick();
  });
}

async function ensureServer() {
  try {
    await waitForUrl(baseURL, 2_000);
    return null;
  } catch {
    const child = spawn('pnpm', ['--filter', '@communia/mobile', 'web'], {
      cwd: root,
      stdio: 'ignore',
      detached: true,
    });
    child.unref();
    await waitForUrl(baseURL);
    return child;
  }
}

const pause = (page, ms) => page.waitForTimeout(ms);

async function enterAsNora(page) {
  await page.goto('/');
  await page.waitForFunction(() => Boolean(localStorage.getItem('communia-v1')));
  await pause(page, 1_200);
  await page.getByLabel('Codice invito').fill('marta-ca-bortolani');
  await pause(page, 600);
  await page.getByRole('button', { name: 'Entra con l’invito' }).click();
  await page.getByLabel('Nome').fill('Nora');
  await page.getByLabel('Dove abiti').fill('Savigno');
  await page.getByLabel('Cosa ti va di scambiare').fill('Orto e conserve');
  await pause(page, 800);
  await page.getByRole('button', { name: 'Entra in Communia' }).click();
  await page.getByRole('heading', { name: 'Casa' }).waitFor();
  await pause(page, 1_500);
  await page.getByText('Salta').click();
  await page.getByRole('button', { name: 'Inserisci un annuncio' }).waitFor();
  await pause(page, 1_000);
}

async function navSection(page, label) {
  const desktop = page.getByRole('link', { name: label, exact: true });
  const mobile = page.getByRole('button', { name: label, exact: true });
  if (await desktop.isVisible().catch(() => false)) await desktop.click();
  else await mobile.click();
  await pause(page, 1_400);
}

async function runTour(page) {
  await enterAsNora(page);

  await page.getByText('Cavolo nero e porri di questa settimana').click();
  await pause(page, 2_000);
  await page.goBack();
  await pause(page, 800);

  await navSection(page, 'Mappa');
  await pause(page, 2_000);

  await navSection(page, 'Calendario');
  await pause(page, 1_800);

  await navSection(page, 'Enciclopedia');
  await pause(page, 1_200);
  const entry = page.getByRole('link').filter({ hasText: /./ }).first();
  if (await entry.isVisible().catch(() => false)) {
    await entry.click();
    await pause(page, 1_800);
    await page.goBack();
    await pause(page, 600);
  }

  await page.getByRole('button', { name: 'Il tuo menu' }).click();
  await pause(page, 1_200);

  await page.goto('/avvisi');
  await pause(page, 1_500);

  await page.goto('/chat');
  await pause(page, 1_200);
  const thread = page.getByRole('link').filter({ hasText: /./ }).first();
  if (await thread.isVisible().catch(() => false)) {
    await thread.click();
    await pause(page, 1_800);
  }

  await page.goto('/profilo');
  await pause(page, 1_800);

  await page.goto('/scambio-concluso');
  await pause(page, 1_500);

  await page.goto('/concludi');
  await pause(page, 1_200);

  await navSection(page, 'Bacheca');
  await page.getByRole('button', { name: 'Inserisci un annuncio' }).waitFor();
  await pause(page, 1_500);
}

async function main() {
  if (fs.existsSync(outFile)) fs.unlinkSync(outFile);

  const server = await ensureServer();
  const videoDir = path.join(root, '.demo-video-tmp');
  fs.mkdirSync(videoDir, { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1280, height: 800 },
    recordVideo: { dir: videoDir, size: { width: 1280, height: 800 } },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(60_000);

  try {
    await runTour(page);
  } finally {
    await context.close();
    await browser.close();
  }

  const webm = fs.readdirSync(videoDir).find((f) => f.endsWith('.webm'));
  if (!webm) throw new Error('video non generato');
  fs.renameSync(path.join(videoDir, webm), outFile);
  fs.rmSync(videoDir, { recursive: true, force: true });

  if (server) {
    try {
      process.kill(-server.pid, 'SIGTERM');
    } catch {
      /* server esterno o già chiuso */
    }
  }

  const stat = fs.statSync(outFile);
  console.log(`Salvato ${outFile} (${(stat.size / 1024 / 1024).toFixed(1)} MiB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
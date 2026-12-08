# ADR-0003: Turborepo sul workspace pnpm

## Status

Accepted

## Date

2026-12-08

## Context

Il repository è un workspace pnpm (`apps/*`, `packages/*`) con tre package: `@communia/mobile`, `@communia/api`, `@communia/domain`. I comandi di radice lanciano `pnpm --filter` in sequenza. Non c’è un grafo delle dipendenze fra task, e un commit o un push non passano da un controllo locale.

Nessun package emette JavaScript: `tsc` è `noEmit`, l’API in produzione parte con `tsx`, il client si pubblica con EAS. La build locale serve a fermare i tipi prima del push, non a produrre un artefatto. `test:e2e` ha bisogno di Playwright e di Expo web, quindi non può stare nello stesso gate dei test unitari e di integrazione.

## Options Considered

### Sequenza `pnpm --filter` (come oggi)

- Pros: nessun tool in più; i comandi sono già quelli della CI.
- Cons: l’ordine si scrive a mano; niente cache; i gate git restano da inventare fuori dal grafo.

### Turborepo sopra il workspace pnpm (scelta)

- Pros: un solo grafo per `test`, `lint`, `typecheck` e `build`; pnpm resta il package manager; la CI filtra i package come oggi; `dev:api` e `dev:mobile` possono restare script pnpm, senza task persistenti.
- Cons: una devDependency di radice e un `turbo.json` da tenere allineato agli script dei package.

### Nx

- Pros: grafo e cache, come Turborepo.
- Cons: più superficie di quanta ne serva a tre package che non emettono bundle. Scartato.

### Gate solo come regola dell’editor

- Pros: nessun hook da installare.
- Cons: non corre su `git commit` / `git push` di chi non usa quell’editor. Scartato.

## Decision

Si usa **Turborepo** sopra il workspace pnpm. I task di radice `build`, `test`, `lint` e `typecheck` sono `turbo run`. `dev:api` e `dev:mobile` restano gli script pnpm attuali. `test:e2e` resta alla radice, fuori da Turborepo.

La build locale di ogni package è `tsc --noEmit`: non c’è emit, perché l’API parte con `tsx` e il client si pubblica con EAS.

Gli hook git sono **Husky** (non una regola dell’editor): pre-commit esegue `pnpm test` (unit e integration); pre-push esegue `pnpm build`. Un exit diverso da zero blocca commit o push. `test:e2e` resta manuale, o in CI a parte: non entra negli hook.

## Consequences

- `pnpm test`, `pnpm lint`, `pnpm typecheck` e `pnpm build` passano dal grafo. Un package senza lo script (per esempio `lint` solo sul client) viene saltato.
- La CI lancia gli stessi task con `--filter`, senza cambiare i passi di deploy Fly ed EAS.
- L’immagine API imposta `HUSKY=0` prima di `pnpm install`, così `prepare` non cerca un repository git.
- La cache di Turborepo (`.turbo`) non si committa. `build` non pubblica file: `outputs` è vuoto.

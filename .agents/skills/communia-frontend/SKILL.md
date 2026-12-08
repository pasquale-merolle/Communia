---
name: communia-frontend
description: Use when implementing an approved Communia screen or client behavior in the Expo app, including routes, NativeWind, Type atoms, and later Figma Code Connect.
disable-model-invocation: true
---

# Frontend di Communia

Implementa una spec già approvata. Se il cambiamento si vede e la spec non c'è, fermati.

## Leggi

1. `docs/superpowers/specs/2026-12-05-frontend-contratto.md` — rotte da implementare. Il file Figma è l’unica fonte visiva. Se una spec lo contraddice, si aggiorna la spec.
2. `docs/superpowers/specs/2026-12-05-atomic-design.md` — pezzi, `Type/*`, cartelle, tabella Figma → `src/ui/…`
3. Spec visiva, navigazione e introduzione solo per foto, testi e tab.
4. I dati non si inventano qui: `docs/superpowers/specs/2026-12-05-backend-contratto.md`.
5. Solo le skill Expo nominate nel prompt. Se non ne nomina: `expo-router` quando cambi le rotte. Non aprire `expo-overview` né le altre cartelle in `.agents/skills/`.
6. Major `expo` in `package.json` → `https://docs.expo.dev/versions/v<major>.0.0/`.

## Dove scrivere

- `apps/mobile/app/` = pagine (rotte). Niente atomi in `app/`.
- `apps/mobile/src/ui/atoms/` — incluso `Title`, `Body`, `Meta`, `Label`, `Button` allineati a `Type/*`.
- `apps/mobile/src/ui/molecules/`, `organisms/`, `templates/`.
- `apps/mobile/src/data/` per client HTTP e store.
- La riga del proprio task e il log in `docs/board/us-*.md`. Non `docs/board/README.md`.

Nomi Figma = export codice (tabella in spec atomic). Un pezzo nuovo si promuove dal basso.

## Code Connect

Piano Figma attuale: **Starter**. I tool Code Connect MCP non partono. Non scrivere `.figma.ts` finché il piano non è Org/Enterprise Dev/Full e i componenti non sono pubblicati in libreria. Fino ad allora implementa contro la tabella mapping della spec atomic.

Quando il piano c’è: skill `figma-code-connect`, file `ComponentName.figma.ts` (mai `.figma.tsx`), accanto al componente in `src/ui/`.

## Non toccare

`supabase/`, `apps/api/`, pipeline. `packages/domain` solo con incarico dell’orchestratore.

Prima di restituire: `pnpm --filter @communia/mobile lint` e `pnpm --filter @communia/mobile typecheck`.

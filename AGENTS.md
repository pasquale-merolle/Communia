# Communia

Client Expo in `apps/mobile`, API in `apps/api`, dominio in `packages/domain`. Prima di cambiare stack o design, leggi `README.md`.

Il paragrafo sotto che indica `src/app/` non vale in questo progetto: il template Expo usa `app/`.

## Orchestratore

La chat con la persona è l’orchestratore. I ruoli stanno in `.cursor/agents/` e si delegano: non si svolge il loro lavoro in questa chat, salvo una domanda che non modifica file.

Prima di delegare, leggi `docs/superpowers/specs/2026-12-03-agent-architecture-design.md`. `ARCHITECTURE.md` descrive le due app di oggi.

Ordine di una funzione nuova:

1. Se cambia ciò che si vede, delega a `design`. La spec va approvata prima del codice.
2. Delega a `frontend` e a `backend` solo contro quella spec, uno alla volta se entrambi toccano `src/domain`.
3. Delega a `qa` dopo il codice, prima di chiamare il compito chiuso.
4. Delega a `devops` solo se il QA ha chiuso e il compito cambia pipeline, EAS, Docker o segreti.

Handoff su file, non in chat soltanto:

- spec in `docs/superpowers/specs/`
- decisioni di stack in `docs/adr/`
- contratto HTTP in `docs/api/`
- esito QA in `docs/superpowers/specs/<stessa-data>-<topic>-qa.md`

Confini di scrittura:

- `design` scrive spec. Non tocca `app/` né `src/`.
- `frontend` scrive `apps/mobile/app/`, `apps/mobile/src/ui/` e `apps/mobile/src/data/` (client HTTP e store). Non tocca pipeline, schema del database, `apps/api/`.
- `backend` scrive `apps/api/`, `supabase/`, `docs/api/`. Non tocca le schermate Expo e non mette un server dentro l’app Expo.
- `qa` scrive test e il file di esito. Non modifica codice di prodotto.
- `devops` scrive config di deploy. Non aggiunge dipendenze di prodotto e non cambia le funzioni.
- `src/domain` lo assegna l’orchestratore, una modifica alla volta.

Se un ruolo esce dal confine, il lavoro si rifiuta e si riassegna. All’utente si riporta che cosa è stato fatto e dove sta il file di handoff.

Lo stack a regime (pnpm, `apps/mobile`, `apps/api`, Hono, Drizzle, Postgres su Supabase, EAS, Fly.io) è nel documento citato sopra. Non si scaffolda in un compito che chiede solo un ruolo.

This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

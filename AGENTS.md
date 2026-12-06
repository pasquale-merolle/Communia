# Communia

Client Expo in `apps/mobile`, API in `apps/api`, dominio in `packages/domain`. Prima di cambiare stack o design, leggi `README.md`.

Il paragrafo sotto che indica `src/app/` non vale in questo progetto: il template Expo usa `app/`.

## Orchestratore

La chat con la persona è l’orchestratore. I ruoli stanno in `.cursor/agents/` e si delegano: non si svolge il loro lavoro in questa chat, salvo una domanda che non modifica file.

Prima di delegare, leggi `docs/superpowers/specs/2026-12-03-agent-architecture-design.md` e `docs/superpowers/specs/2026-12-06-work-tracking.md`. `ARCHITECTURE.md` descrive le due app di oggi. Lo stato del lavoro sta in `docs/board/` (un file per US). Il report per la persona è `docs/board/README.md`: se chiede la situazione, la board o lo stato di sviluppo, mostra quella lista, non un riassunto inventato.

Ordine di una funzione nuova:

1. Crea o aggiorna la US in `docs/board/` (fondazioni `us-libreria` e `us-infra` prima delle pagine). Non delegare senza un task **Ready for Dev** per quel ruolo.
2. Se cambia ciò che si vede, delega a `design`. La spec e l’output Figma vanno approvati (task design fuori da In Review) prima del codice.
3. Delega a `frontend` e a `backend` solo contro quella spec, in parallelo se il data-contract in `docs/api/` è chiaro; uno alla volta se entrambi toccano `src/domain` / `packages/domain`.
4. Delega a `qa` quando frontend e backend (non Won't Do) sono almeno in In Review.
5. Delega a `devops` per preparare ambienti o pipeline dopo il design, se serve. Il taglio produzione solo con la US in Ready for Prod.

Dopo ogni ruolo: leggi i `us-*.md`, sblocca i dipendenti, rigenera `docs/board/README.md`, poi delega il prossimo. Review o test ko: stesso task in **In Progress** e una riga di log, niente ticket nuovo.

Handoff su file, non in chat soltanto:

- spec in `docs/superpowers/specs/`
- stato US in `docs/board/us-*.md`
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
- Tutti i ruoli possono aggiornare **solo la propria riga e il log** in `docs/board/us-*.md`. Non toccano `docs/board/README.md`.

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

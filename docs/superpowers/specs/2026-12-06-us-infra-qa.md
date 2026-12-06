# QA: US infrastruttura (prove locali)

Data: 6 dicembre 2026  
US: `us-infra`  
Spec operativa: [`docs/deploy.md`](../../deploy.md)  
Perimetro taglio (riferimento): [`2026-12-05-backend-contratto.md`](./2026-12-05-backend-contratto.md), [`2026-12-05-slice-pubblicabile-qa.md`](./2026-12-05-slice-pubblicabile-qa.md)

Nessun health su Fly, nessun `eas deploy`, nessuna chiamata a URL remoti. Il QA remoto **non è verde**.

## Comandi eseguiti

Dalla radice `/Users/pasqualemerolle/Developer/Communia`, con `CI=true` (pnpm in sandbox senza TTY tentava `install` e abortiva).

| Comando | Esito |
| --- | --- |
| `pnpm --filter @communia/domain test` | pass — 2 file, 10 test; linee 100% (soglia 90%) |
| `pnpm --filter @communia/api test` | pass — 3 file, 8 test; linee 92.68% |
| `pnpm --filter @communia/api typecheck` | pass (`tsc --noEmit`) |
| `pnpm --filter @communia/mobile test` | pass — 5 file, 8 test; linee 98.41% sul perimetro `src/data` |
| `pnpm --filter @communia/mobile lint` | pass (`expo lint`) |
| `pnpm --filter @communia/mobile typecheck` | pass (`tsc --noEmit`) |

Non eseguiti: `npx expo lint` / `npx tsc --noEmit` dalla cartella mobile (equivalenti via filter); `pnpm test:e2e`; deploy.

## Copertura locale

- Domain: formattazione, persone, validazione del taglio (invito, ingresso, sessione, profilo).
- API: handler del taglio (bootstrap, anteprima, ingresso, bacheca, profilo, 401) in test Vitest, senza Postgres live.
- Client: HTTP, token, board locale, config (`src/data`).
- Typecheck API e mobile; lint Expo sul package mobile.

Allineato al perimetro già descritto in `2026-12-05-slice-pubblicabile-qa.md`. Store React, schermate Expo e processo `apps/api/src/index.ts` restano fuori dalla coverage misurata.

## Non verificato

- Health API su Fly (`communia-api` / `https://communia-api.fly.dev`).
- Client su EAS Hosting che parla con l’API (`EXPO_PUBLIC_API_URL`, `eas deploy`).
- Schema applicato su Supabase live (`supabase/schema.sql`).
- Secret (`DATABASE_URL`, `COMMUNIA_BOOTSTRAP_SECRET`, `FLY_API_TOKEN`, `EXPO_TOKEN`, `COMMUNIA_WEB_ORIGIN`) e primo invito bootstrap remoto.

Motivo: account e secret della persona, da creare dopo. Task qa sulla board: **On Hold** (remoto).

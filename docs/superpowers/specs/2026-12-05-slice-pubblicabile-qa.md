# QA: taglio pubblicabile (ingresso, bacheca, profilo)

Data: 5 dicembre 2026  
Perimetro: `packages/domain`, `apps/api` (handler del taglio), `apps/mobile/src/data` (client, token, board locale, config).

## Comandi eseguiti

| Comando | Esito |
| --- | --- |
| `pnpm --filter @communia/domain test` | pass, linee 100% (soglia 90%) |
| `pnpm --filter @communia/api test` | pass, linee 92.68% |
| `pnpm --filter @communia/mobile test` | pass, linee 98.41% sul perimetro `src/data` indicato |
| `pnpm --filter @communia/api typecheck` | pass |
| `pnpm --filter @communia/domain typecheck` | pass |
| `pnpm --filter @communia/mobile typecheck` | pass |
| `pnpm --filter @communia/mobile lint` | pass |

## Percorsi coperti

- Invito bootstrap, anteprima, ingresso, sessione, bacheca vuota, patch profilo/`introSeen`/foto, uscita 401.
- Porta: testo del file (niente profilo di prova).
- Client HTTP: 401, rete assente, 204, rotte del taglio.

## E2E Playwright

Config in `playwright.config.ts`, spec `e2e/ingresso.spec.ts` (porta e onboarding senza codice). Va lanciato con `pnpm test:e2e` a Expo web acceso, o il config avvia `pnpm --filter @communia/mobile web`. Non è nella job CI del primo giro: Expo web in GitHub Actions supera il tempo utile del piano free senza cache Metro.

## Fuori soglia di coverage

Store React, schermate Expo, `apps/api/src/index.ts` (processo). Non fanno parte del perimetro misurato.

## Non verificato in questo file

Deploy live su Fly e EAS Hosting: servono i secret (`DATABASE_URL`, `COMMUNIA_BOOTSTRAP_SECRET`, `FLY_API_TOKEN`, `EXPO_TOKEN`, `EXPO_PUBLIC_API_URL`) e `supabase/schema.sql` applicato. Le pipeline sono in `.github/workflows/`.

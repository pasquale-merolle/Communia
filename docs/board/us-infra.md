# US Infrastruttura

- id: `us-infra`
- stato: On Hold
- blocked_by: account e secret della persona (Supabase, Fly, EAS, GitHub)

Spec operativa: [`docs/deploy.md`](../deploy.md). Stack: [`2026-12-03-agent-architecture-design.md`](../superpowers/specs/2026-12-03-agent-architecture-design.md).

## Descrizione

Due deploy distinti (client EAS, API Fly), secret fuori dal repo, Postgres su Supabase. Senza questa US almeno in Ready for Test, le altre US non usano Ready for Test → Released.

## Criteri di accettazione

- Pipeline su `main` per `apps/mobile` e `apps/api` come in `docs/deploy.md`.
- Secret solo in GitHub / EAS / Fly, mai nel repository.
- Ambiente di test raggiungibile (API + client) dopo i secret e `supabase/schema.sql`.
- QA remoto del taglio ingresso/bacheca/profilo eseguito almeno una volta.

## Task

### ❌ design — Won't Do

Descrizione: nessun output Figma per pipeline e ambienti.

Criteri: confermato che non serve schermata.

Output: —.

### ❌ frontend — Won't Do

Descrizione: nessuna schermata in questo incremento.

Criteri: confermato che il client non cambia per la sola pipeline.

Output: —.

### backend — In Review

Descrizione: API e schema nel repo, pronti da collegare al Postgres ospitato.

Criteri:

- `apps/api/` e `supabase/schema.sql` presenti.
- Test locali del taglio passati.

Output: API, schema, test del taglio.

### qa — On Hold

Descrizione: provare API e client sugli ambienti remoti quando i secret ci sono.

Criteri:

- Health API su Fly.
- Client su EAS Hosting parla con l’API.
- Esito in un file `*-qa.md`.

Output: prove locali in [`2026-12-06-us-infra-qa.md`](../superpowers/specs/2026-12-06-us-infra-qa.md). Remoto On Hold: account e secret della persona.

### devops — Ready for Test

Descrizione: flusso di publish in repo, e il monorepo guidato da Turborepo con i gate git locali.

Criteri:

- `docs/deploy.md` e workflow GitHub.
- Istruzioni secret; deploy live verificato dal QA, non da questo task da solo.
- `turbo.json`: test, lint, typecheck e build passano da Turborepo. `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm build` restano i comandi alla radice. `dev:api` e `dev:mobile` restano quelli del README.
- Pre-commit: `pnpm test` (unit e integration, non `test:e2e`). Exit diverso da zero blocca il commit.
- Pre-push: `pnpm build`. Exit diverso da zero blocca il push. Build = `tsc --noEmit` nei tre package (niente emit: l’API parte con tsx, il client si pubblica con EAS).
- `pnpm test` e `pnpm build` verdi in locale dopo il cambiamento.
- ADR della scelta in `docs/adr/`.

Output: [`docs/deploy.md`](../deploy.md), `.github/workflows/`, `turbo.json`, hook git, ADR.

## Log

| Data | Ruolo | Da | A | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-05 | design | Discovery | Won't Do | Nessun output Figma |
| 2026-12-05 | frontend | Discovery | Won't Do | Nessuna schermata |
| 2026-12-05 | backend | In Progress | In Review | API e test del taglio in repo |
| 2026-12-05 | devops | In Progress | Ready for Test | Pipeline e istruzioni; secret e SQL su Supabase da applicare |
| 2026-12-05 | qa | Backlog | Ready for Dev | Sbloccato per test remoto; non eseguito (secret) |
| 2026-12-06 | orchestratore | — | — | Board: collo di bottiglia QA Ready for Dev |
| 2026-12-06 | orchestratore | — | — | Stack confermato Fly+EAS (niente API in Expo). Account/secret dopo. Devops In Progress: un Dockerfile, build locale. QA In Progress: prove locali, remoto On Hold. |
| 2026-12-06 | devops | In Progress | Ready for Test | Un solo `Dockerfile.api` (rimosso `apps/api/Dockerfile`); `docker build -f Dockerfile.api .` ok. `docs/deploy.md` checklist: Supabase schema → Fly app+secrets → EAS → GitHub. Live (Fly/EAS) attende account/secret della persona; QA remoto On Hold. |
| 2026-12-06 | qa | In Progress | On Hold | Test/lint/typecheck locali passati. Remoto non eseguito: account e secret della persona. Esito `2026-12-06-us-infra-qa.md`. |
| 2026-12-06 | orchestratore | — | On Hold | US On Hold: qa On Hold. Devops Ready for Test. README rigenerato. Ripresa: account poi qa Ready for Dev. |
| 2026-12-08 | orchestratore | Ready for Test | Ready for Dev | Nuovo incremento sullo stesso task: Turborepo, pre-commit (`pnpm test`), pre-push (`pnpm build`). US resta On Hold (qa). |
| 2026-12-08 | devops | Ready for Dev | In Progress | Turborepo sul workspace pnpm, hook Husky pre-commit/pre-push. |
| 2026-12-08 | devops | In Progress | Ready for Test | `pnpm test`, `lint`, `typecheck`, `build` verdi in locale via Turborepo. Pre-commit `pnpm test`, pre-push `pnpm build`. Live Fly/EAS fuori: QA On Hold per i secret. |
| 2026-12-08 | orchestratore | — | On Hold | README rigenerato. Nessun dipendente da sbloccare: qa resta On Hold (secret). |

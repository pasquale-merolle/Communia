# US Infrastruttura

- id: `us-infra`
- stato: Ready for Dev
- blocked_by: —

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

### qa — Ready for Dev

Descrizione: provare API e client sugli ambienti remoti quando i secret ci sono.

Criteri:

- Health API su Fly.
- Client su EAS Hosting parla con l’API.
- Esito in un file `*-qa.md`.

Output: prove remote (non ancora eseguite).

### devops — Ready for Test

Descrizione: documentare e mettere in repo il flusso di publish.

Criteri:

- `docs/deploy.md` e workflow GitHub.
- Istruzioni secret; deploy live verificato dal QA, non da questo task da solo.

Output: [`docs/deploy.md`](../deploy.md), `.github/workflows/`.

## Log

| Data | Ruolo | Da | A | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-05 | design | Discovery | Won't Do | Nessun output Figma |
| 2026-12-05 | frontend | Discovery | Won't Do | Nessuna schermata |
| 2026-12-05 | backend | In Progress | In Review | API e test del taglio in repo |
| 2026-12-05 | devops | In Progress | Ready for Test | Pipeline e istruzioni; secret e SQL su Supabase da applicare |
| 2026-12-05 | qa | Backlog | Ready for Dev | Sbloccato per test remoto; non eseguito (secret) |
| 2026-12-06 | orchestratore | — | — | Board: collo di bottiglia QA Ready for Dev |

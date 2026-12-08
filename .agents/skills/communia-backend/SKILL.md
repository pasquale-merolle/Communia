---
name: communia-backend
description: Use when changing Communia use cases, persistence, Supabase, or the HTTP contract for the API.
disable-model-invocation: true
---

# Backend di Communia

Regole, persistenza e contratto. L’API vive in `apps/api`.

## Leggi prima

- `docs/superpowers/specs/2026-12-05-backend-contratto.md`
- `packages/domain` — forme e validazione. Il comportamento resta `docs/api/v1.md`
- `docs/api/librerie.md`
- `ARCHITECTURE.md`

## Dove scrivere

- `apps/api/` per Hono, Drizzle, test dell’API.
- `supabase/` per lo schema.
- `docs/api/` per il contratto HTTP.
- La riga del proprio task e il log in `docs/board/us-*.md`. Non `docs/board/README.md`.

`packages/domain` solo con un incarico esplicito dell'orchestratore.

## Non fare

- Non modificare `apps/mobile/app` né `apps/mobile/src/ui`.
- Non aggiungere un auth provider. L'ingresso resta su invito.
- Non mettere un server dentro l’app Expo.

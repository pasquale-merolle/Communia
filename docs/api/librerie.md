# Librerie

Lo split è iniziato. Il contratto dati è `packages/domain`.

## API (`apps/api`)

Hono, Drizzle, `postgres` verso Postgres su Supabase. Vitest e PGlite nei test. Nessun provider di identità. Nessuno Zod: la validazione è in `@communia/domain`.

## Client (`apps/mobile`)

`fetch` + Bearer. `expo-secure-store` sul nativo. Niente `@supabase/supabase-js`, niente axios.

| Feature | Libreria |
| --- | --- |
| Porta, onboarding, bacheca, profilo, introduzione | `expo-router`, pezzi in `src/ui` |
| Foto del profilo | `expo-image-picker` |
| Token nativo | `expo-secure-store` |

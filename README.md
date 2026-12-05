# Communia

Scambi non economici intorno a Ca Bortolani, Valsamoggia (BO). Un repository, due app: client Expo (`apps/mobile`) e API Hono (`apps/api`). Postgres sta su Supabase. Interfaccia in italiano, stile **Carta e collina**.

## Sviluppo

```bash
cd ~/Developer/Communia
pnpm install
pnpm dev:api      # http://localhost:8787
pnpm dev:mobile   # http://localhost:8081
```

Senza `EXPO_PUBLIC_API_URL` il client usa il seme su questo dispositivo. Codice fittizio: `marta-ca-bortolani`.

Con l’API, copia `.env.example` in `apps/api/.env` e in `apps/mobile/.env`. Applica `supabase/schema.sql` sul progetto Supabase. Poi minta il primo invito:

```bash
curl -X POST http://localhost:8787/v1/invites/bootstrap \
  -H 'Content-Type: application/json' \
  -d '{"secret":"IL_TUO_SEGRETO"}'
```

Apri il `webUrl` o scrivi il codice sulla porta. Non si entra come Marta.

## Test

```bash
pnpm test                 # unit + integration, coverage ≥ 90% sul taglio
pnpm test:e2e             # Playwright sul web locale
```

## Pubblicazione

Guida: [`docs/deploy.md`](docs/deploy.md). Un push su `main` prova e pubblica API (Fly.io) e client (EAS Hosting). Prima servono i secret e il setup una tantum descritti lì.

## Licenza

Il file `LICENSE` è ancora quello del template Expo. La licenza del progetto non è stata scelta.

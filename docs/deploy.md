# Pubblicare Communia

Due app, un push. Su `main` GitHub Actions prova e pubblica **entrambe**: API su Fly.io (`fra`), client web su EAS Hosting. I secret non stanno nel repository.

Piani free: Postgres su Supabase (piano free), Fly.io con `auto_stop_machines = "stop"` e `min_machines_running = 0` (le macchine si spengono da sole, cold start al primo hit), quota EAS Hosting. GitHub Pages e AWS non fanno parte di questo flusso.

Immagine API: un solo file, [`Dockerfile.api`](../Dockerfile.api) in radice (contesto monorepo: workspace, `.npmrc`, `packages/domain`). `apps/api/Dockerfile` non esiste.

## Una volta sola (quando hai gli account)

Gli account Fly, Supabase, EAS e i secret GitHub li crea la persona: niente `fly apps create`, niente `eas deploy --prod`, niente login remoto da questa checklist finché gli account non ci sono. Poi, in quest’ordine:

### 1. Supabase (schema)

1. Crea un progetto sul piano free.
2. SQL Editor: esegui [`supabase/schema.sql`](../supabase/schema.sql).
3. Copia la **connection string** (URI, utente `postgres` o pooler). Non la anon key e non la `service_role` nel client.

### 2. Fly.io (app + secret API)

```bash
fly auth login
fly apps create communia-api
fly secrets set --app communia-api \
  DATABASE_URL='postgres://…' \
  COMMUNIA_BOOTSTRAP_SECRET='…un segreto lungo…' \
  COMMUNIA_WEB_ORIGIN='https://<url-eas>' \
  OPENROUTESERVICE_API_KEY='…'
```

`COMMUNIA_WEB_ORIGIN` è l’origine HTTPS del client su EAS (la conosci dopo il primo hosting; nel frattempo va bene l’URL provvisorio, poi aggiorni il secret). Regione, health check e spegnimento macchine sono in [`apps/api/fly.toml`](../apps/api/fly.toml). Nome app: `communia-api`.

`OPENROUTESERVICE_API_KEY` serve a `GET /v1/routes` (percorso piedi/auto). Resta **solo sull’API** (`communia-api` su Fly e, in locale, `.env` non committato). Mai `EXPO_PUBLIC_*`, mai nel client, mai nel repository. GitHub Actions **non** lo legge: i test API non chiamano OpenRouteService; `flyctl deploy` usa i secret già sull’app Fly, non un secret GitHub. Account ORS e `fly secrets set` per questa chiave: solo dopo conferma della persona (non in questa checklist da soli).

### 3. Expo / EAS (client web)

```bash
cd apps/mobile
npx eas-cli@latest login
npx eas-cli@latest deploy --prod
```

Il `projectId` è già in `app.json` (`pasquino`). Il primo `deploy` crea il sito Hosting e stampa l’URL. Imposta `EXPO_PUBLIC_API_URL` su `https://communia-api.fly.dev` (o l’URL Fly reale) come variabile EAS e come secret GitHub.

Token CI: [expo.dev](https://expo.dev) → Access tokens → `EXPO_TOKEN`.

### 4. Secret su GitHub

Repo: [github.com/pasquale-merolle/Communia](https://github.com/pasquale-merolle/Communia). Branch di produzione: `main`.

Repo → Settings → Secrets and variables → Actions:

| Secret | Dove serve | Valore |
| --- | --- | --- |
| `FLY_API_TOKEN` | API | `fly tokens create deploy` |
| `EXPO_TOKEN` | client | token Expo |
| `EXPO_PUBLIC_API_URL` | client in CI | `https://communia-api.fly.dev` (senza slash finale) |

`DATABASE_URL`, `COMMUNIA_BOOTSTRAP_SECRET` e `OPENROUTESERVICE_API_KEY` stanno **solo su Fly**, non in GitHub. `COMMUNIA_WEB_ORIGIN` idem.

Finché manca un pezzo, il push su `main` farà fallire il job di deploy (i test possono comunque passare).

### 5. Primo membro

Dopo che l’API è in aria:

```bash
curl -X POST https://communia-api.fly.dev/v1/invites/bootstrap \
  -H 'Content-Type: application/json' \
  -d '{"secret":"<COMMUNIA_BOOTSTRAP_SECRET>"}'
```

Apri il `webUrl` o scrivi il `code` sulla porta. Non si entra come Marta.

## Cosa succede a ogni push su `main`

```mermaid
flowchart TD
  push[Push su main]
  apiTest[Workflow API: test domain + api]
  feTest[Workflow Mobile: test lint typecheck]
  fly[flyctl deploy produzione]
  eas[eas deploy --prod]
  push --> apiTest
  push --> feTest
  apiTest --> fly
  feTest --> eas
```

File: [`.github/workflows/api.yml`](../.github/workflows/api.yml) e [`.github/workflows/mobile.yml`](../.github/workflows/mobile.yml).

- **Pull request** verso `main`: solo test, nessun deploy.
- **Push su `main`**: i due workflow partono **sempre entrambi** (non filtrano sulla cartella). Se i test passano, API → Fly, client → EAS Hosting `--prod`.
- Un job rosso non pubblica quell’app. L’altra può andare comunque, perché i workflow sono indipendenti.

Per una funzione nuova: branch, PR, merge su `main`. Non serve un deploy a mano se i secret del passo 4 ci sono.

## Comandi locali (senza aspettare CI)

```bash
# Immagine API (verifica locale, dalla radice)
docker build -f Dockerfile.api .

# API, dalla radice del repo
flyctl deploy --config apps/api/fly.toml --dockerfile Dockerfile.api

# Client
cd apps/mobile && npx eas-cli@latest deploy --prod
```

## Quando riprendiamo

Il taglio in codice c’è (ingresso, introduzione, bacheca, profilo). Manca il giro live: account e secret (Supabase, Fly, EAS, GitHub), `fly apps create`, primo `eas deploy`, schema su Supabase, poi un push su `main` e i due job verdi. Il resto delle schermate (mappa, chat, calendario, POST annunci/scambi) è fuori da questo taglio.

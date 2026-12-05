# Pubblicare Communia

Due app, un push. Su `main` GitHub Actions prova e pubblica **entrambe**: API su Fly.io (`fra`), client web su EAS Hosting. I secret non stanno nel repository.

Piani free: Postgres su Supabase, macchine Fly che si spengono da sole, quota EAS Hosting. GitHub Pages e AWS non fanno parte di questo flusso.

## Una volta sola (prima del primo `main`)

Fallo in quest’ordine. Finché manca un pezzo, il push su `main` farà fallire il job di deploy (i test possono comunque passare).

### 1. GitHub

Repo: [github.com/pasquale-merolle/Communia](https://github.com/pasquale-merolle/Communia). Branch di produzione: `main`.

### 2. Supabase (dati)

1. Crea un progetto sul piano free.
2. SQL Editor: esegui [`supabase/schema.sql`](../supabase/schema.sql).
3. Copia la **connection string** (URI, utente `postgres` o pooler). Non la anon key e non la `service_role` nel client.

### 3. Fly.io (API)

```bash
fly auth login
fly apps create communia-api
fly secrets set --app communia-api \
  DATABASE_URL='postgres://…' \
  COMMUNIA_BOOTSTRAP_SECRET='…un segreto lungo…' \
  COMMUNIA_WEB_ORIGIN='https://<url-eas>'
```

`COMMUNIA_WEB_ORIGIN` è l’origine HTTPS del client su EAS (la conosci dopo il primo hosting; nel frattempo va bene l’URL provvisorio, poi aggiorni il secret). Regione e health check sono in [`apps/api/fly.toml`](../apps/api/fly.toml). Nome app: `communia-api`.

### 4. Expo / EAS (client web)

```bash
cd apps/mobile
npx eas-cli@latest login
npx eas-cli@latest deploy --prod
```

Il `projectId` è già in `app.json` (`pasquino`). Il primo `deploy` crea il sito Hosting e stampa l’URL. Imposta `EXPO_PUBLIC_API_URL` su `https://communia-api.fly.dev` (o l’URL Fly reale) come variabile EAS e come secret GitHub.

Token CI: [expo.dev](https://expo.dev) → Access tokens → `EXPO_TOKEN`.

### 5. Secret su GitHub

Repo → Settings → Secrets and variables → Actions:

| Secret | Dove serve | Valore |
| --- | --- | --- |
| `FLY_API_TOKEN` | API | `fly tokens create deploy` |
| `EXPO_TOKEN` | client | token Expo |
| `EXPO_PUBLIC_API_URL` | client in CI | `https://communia-api.fly.dev` (senza slash finale) |

`DATABASE_URL` e `COMMUNIA_BOOTSTRAP_SECRET` stanno **solo su Fly**, non in GitHub. `COMMUNIA_WEB_ORIGIN` idem.

### 6. Primo membro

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

Per una funzione nuova: branch, PR, merge su `main`. Non serve un deploy a mano se i secret del passo 5 ci sono.

## Comandi locali (senza aspettare CI)

```bash
# API, dalla radice del repo
flyctl deploy --config apps/api/fly.toml --dockerfile Dockerfile.api

# Client
cd apps/mobile && npx eas-cli@latest deploy --prod
```

## Quando riprendiamo

Il taglio in codice c’è (ingresso, introduzione, bacheca, profilo). Manca il giro live: secret, `fly apps create`, primo `eas deploy`, schema su Supabase, poi un push su `main` e i due job verdi. Il resto delle schermate (mappa, chat, calendario, POST annunci/scambi) è fuori da questo taglio.

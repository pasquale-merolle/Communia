# QA — il cerchio (proposta e conferma)

Data: 8 dicembre 2026  
Spec: [`2026-12-08-cerchio-design.md`](2026-12-08-cerchio-design.md)  
Board: [`docs/board/us-cerchio.md`](../../board/us-cerchio.md)

## Esito complessivo

**Conforme** alla spec sui criteri verificati in automatico. Nessun KO verso frontend o backend.

Il task **qa** passa a **In Review** (non Done: rilascio in attesa di `us-infra`).

## Casi coperti

| Area | Caso | Dove |
| --- | --- | --- |
| Dominio | Reputazione a conferma; ruoli conferma/ritiro; dono senza ore; banca solo a conferma; un solo `attesa` per annuncio; annuncio chiuso / solo autore; terza persona esclusa da ore e reputazione; chiusura annuncio a conferma; legacy senza `status` → `confermato` | `packages/domain/src/__tests__/cerchio.test.ts` |
| API | Proposta, conferma (annuncio + banca), ritiro; 401/404/422; ore solo sui due partecipanti | `apps/api/src/__tests__/cerchio.test.ts` |
| Client store | Normalizzazione stati; `confirmExchange` sul client | `apps/mobile/src/data/__tests__/localBoard.test.ts`, `client.test.ts` |
| E2E web locale | Marta propone su annuncio `n-cavolo` → numero invariato, «In attesa» / «Ritira», niente «Conferma»; Davide conferma → +1; bacheca con «Cerchi chiusi» e racconto; Marta senza «Conferma» sulla propria proposta | `e2e/cerchio.spec.ts` |

### Non eseguito in e2e (coperto da unit o fuori scope QA)

- Testi copy su `/nuovo`, `/avvisi`, vuoti bacheca con soli filtri (coperti da review frontend precedente + test mobile generici).
- Modalità API end-to-end (Playwright usa store locale `communia-v1` come `introduzione.spec.ts`).
- Profilo «Il primo cerchio non è ancora chiuso» (nessun test dedicato; non richiesto negli scenari e2e obbligatori).

## Comandi

| Comando | Esito |
| --- | --- |
| `pnpm --filter @communia/domain test` | **OK** — 23 test, 3 file |
| `pnpm --filter @communia/api test` | **OK** — 22 test, 7 file |
| `pnpm --filter @communia/mobile test` | **OK** — 27 test, 10 file |
| `pnpm --filter @communia/mobile typecheck` | **OK** |
| `npx expo lint` (da `apps/mobile`) | **OK** |
| `pnpm test:e2e e2e/cerchio.spec.ts` | **OK** — 1 test passato (~4s; web server `pnpm --filter @communia/mobile web` su `:8081`) |

**Nota:** prima esecuzione e2e in ambiente pulito richiedeva `pnpm exec playwright install chromium` (browser mancante).

## Aggiunte QA

- `e2e/cerchio.spec.ts` — flusso Marta/Davide su seme, sessione via `localStorage` `communia-v1`, `introSeen: true`.

## KO

Nessuno.

## Scostamenti dalla spec

Nessuno rilevato sui criteri di accettazione della US.

---

## Coverage — secondo pass (8 dicembre 2026, ~10:10)

Motivo: soglie di branch in calo in pre-commit su `scambi.ts` e `app.ts`.

### Numeri prima (pre-commit, 10:04)

| Pacchetto | Stmts | Branch | Funcs | Lines | File sotto 90% branch |
| --- | --- | --- | --- | --- | --- |
| **@communia/domain** (soglie 90) | 96.17 | 90.39 | 97.95 | 96.9 | `scambi.ts`: stmts 90.1, **branch 79.01**, funcs 95, lines 92.3 — righe scoperte 33, 124, 140, 202, 208, 282 |
| **@communia/api** (soglie 90) | 96.64 | 90.64 | 100 | 99.24 | `app.ts`: stmts 95.3, **branch 87.74**, funcs 100, lines 98.93 — righe 241, 476 |
| **@communia/mobile** (4 file in include) | (non in log push) | | | | include: `client.ts`, `localBoard.ts`, `config.ts`, `token.ts` |

### Numeri dopo (`pnpm --filter … test`)

| Pacchetto | Stmts | Branch | Funcs | Lines | Test |
| --- | --- | --- | --- | --- | --- |
| **@communia/domain** | **100** | **100** | **100** | **100** | 30 test, 3 file — **OK** |
| **@communia/api** | **96.97** | **91.13** | **100** | **99.62** | 23 test, 7 file — **OK** |
| **@communia/mobile** | **100** | **100** | **100** | **100** | 27 test, 10 file — **OK** |

Altri comandi: `npx expo lint` (da `apps/mobile`) — **OK**; `pnpm --filter @communia/mobile typecheck` — **OK**.

### Casi aggiunti

| Area | Caso | Dove |
| --- | --- | --- |
| Dominio | Sé stessi / persona assente; `noticeId` inesistente; conferma da terza o partecipante assente dal contesto; ritiro da `[0]` e `[1]` con testo ritiro; validazione racconto/feedback/ore; banca con datore «altra»; attesa ignorata se su altro annuncio o già confermato; annunci senza `status` | `packages/domain/src/__tests__/cerchio.test.ts` |
| API | `POST …/withdraw` su id inesistente e come terza persona → 404 `Questo scambio non c’è.` | `apps/api/src/__tests__/cerchio.test.ts` |

### Righe / branch ancora scoperti

| File | Riga | Copribile senza prodotti? | Nota |
| --- | --- | --- | --- |
| `apps/api/src/app.ts` | **241** | **No (irraggiungibile)** | È il bypass auth per `GET /v1/invites/:code` nel middleware `app.use('/v1/*', …)`, registrato **dopo** `app.get('/v1/invites/:code', …)` (riga 145). In Hono la rotta pubblica viene servita prima del middleware; nessuna richiesta di test esegue la riga 241. `GET` invito senza Bearer resta coperto su handler 145 (`api.test.ts`, `edges.test.ts`). |
| `apps/api/src/app.ts` | 476 | Sì | Coperta dal nuovo test withdraw (outsider + id inesistente). |

`packages/domain/src/scambi.ts`: **nessuna riga scoperta** dopo il secondo pass.

### Esito

Soglie ≥ 90 rispettate su dominio, API e mobile. Task **qa** resta **In Review** (rilascio ancora su `us-infra`).
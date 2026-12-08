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
# QA — US comunità (`us-comunita`)

Data: 8 dicembre 2026  
Spec: [`2026-12-08-comunita-design.md`](2026-12-08-comunita-design.md)  
Contratto: [`docs/api/v1.md`](../../api/v1.md)

## Esito task **qa**

**In Review** — verifica conforme alla spec sui comandi eseguiti. Il rilascio US resta in attesa di `us-infra` (non **Done**).

## Comandi (secondo giro, 2026-12-08)

| Comando | Exit code |
| --- | ---: |
| `pnpm --filter @communia/domain test` | 0 |
| `pnpm --filter @communia/api test` | 0 |
| `pnpm --filter @communia/mobile test` | 0 |
| `pnpm --filter @communia/mobile lint` | 0 |
| `pnpm --filter @communia/mobile typecheck` | 0 |
| `pnpm test:e2e` | 0 |

Soglie coverage invariate: domain branch ~95%; API branch **94.91%** (soglia 90%); mobile invariato.

## Verifiche mirate (correzioni precedenti)

| Controllo | Esito |
| --- | --- |
| `segna letto un invito pendente senza aggiungere appartenenza` (`apps/api/src/__tests__/comunita.test.ts`) | Pass — `POST /v1/alerts/:id/read` → **204**, conteggio appartenenze invariato |
| Primario `/scelta-ruolo` disabilitato senza chip | Pass — `apps/mobile/src/data/__tests__/sceltaRuolo.contract.test.ts`; e2e `scelta ruolo: senza chip il primario è disabilitato` (`toBeDisabled`) |

## Casi coperti (test)

| Caso (spec / US) | Dove |
| --- | --- |
| Seme `Ca Bortolani · Valsamoggia`, Luigi referente | domain; e2e |
| Creazione solo referente, comunità vuota | domain, API, mobile, e2e |
| Onboarding `Continua` → `/scelta-ruolo`, primario disabilitato senza chip | e2e + contract mobile |
| Invito legato alla comunità attiva | API, mobile, e2e |
| Secondo codice → avviso; `Accetta` ≠ solo letto | API (read + accept), e2e |
| Codice già usato / già in comunità | API; e2e |
| Switch contenuti per comunità attiva | domain, API, mobile, e2e |
| Ruoli e reputazione/ore per appartenenza | domain, API, mobile |
| Badge invito pendente altra comunità | domain, API, mobile, e2e |
| Vuoto, nome vuoto, codice non valido | API, e2e |

## Test aggiornati (questo giro)

- `e2e/comunita.spec.ts` — asserzione `toBeDisabled` sul primario scelta ruolo (prima il tap su bottone disabilitato andava in timeout Playwright).

## Scostamenti dalla spec

Nessuno bloccante. Nota nota automazione: il tap sul menu per switch comunità su RN web resta fragile in Playwright; lo switch logico è coperto da unit test ed e2e verifica elenco comunità + bacheca dopo cambio `activeCommunityId` in storage.

## Comandi (primo giro)

Primo giro: API exit **1** (`POST /v1/alerts/:id/read` assente), primario scelta ruolo non disabilitato in UI. Risolti negli stessi task backend e frontend.
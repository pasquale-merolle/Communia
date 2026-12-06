# QA: 10 Introduzione

Data: 6 dicembre 2026 (terzo giro, crash web SVG corretto)  
Ruolo: QA (nessuna modifica al codice di prodotto)  
Fonte visiva: Figma `MAiPWb7RDOpLfy7fiCC0ui`, telai mobile  
- Lo spirito / mobile `2063:2128` titolo **Casa**  
- Gli scambi `2063:2198` **Dono**  
- I luoghi `2063:2268` **Ritrovo** (grassetto su bacheca/mappa/calendario/enciclopedia)  
- Il cerchio `2063:2360` **Fiducia**, primario **Entra in comunità**  
Contratto FE: [`2026-12-05-frontend-contratto.md`](2026-12-05-frontend-contratto.md) (`/introduzione`)  
Board: [`docs/board/us-10-introduzione.md`](../../board/us-10-introduzione.md)

La spec del 4 dicembre (titoli Lo spirito / lead 18) **non** è più la fonte dei testi. Restano validi i tre stati (prima volta, già vista, rilettura).

## Esito

**Pass locale.** I tre stati e i testi Casa / Dono / Ritrovo / Fiducia sono verificati in e2e su Expo web. Il crash `Image.resolveAssetSource` non si ripete: `LocalSvg` usa `SvgXml` e stringhe XML, senza `Image.resolveAssetSource`.

QA va **In Review**. Frontend e backend restano In Review. Remoto Fly/EAS: **non eseguito** (`us-infra` On Hold).

## Comandi eseguiti

Da `/Users/pasqualemerolle/Developer/Communia`.

| Comando | Esito |
| --- | --- |
| `pnpm --filter @communia/mobile test` | **pass** (6 file, 12 test, linee 98.41% sul perimetro `src/data`) |
| `pnpm --filter @communia/mobile lint` | **pass** (`expo lint`, exit 0) |
| `pnpm --filter @communia/mobile typecheck` | **pass** (`tsc --noEmit`, exit 0) |
| `pnpm test:e2e` | **pass** (5/5: 2 ingresso, 3 introduzione). Playwright ha avviato `pnpm --filter @communia/mobile web` su `:8081`. |

Non ho dichiarato verde un controllo non eseguito. Non ho lanciato test domain/api in questo giro.

## Casi

La spec dei tre stati non nomina vuoto, errore o invito su queste schermate. Copertura:

| Stato | Esito | Dove |
| --- | --- | --- |
| Prima volta | **pass e2e** | `e2e/introduzione.spec.ts`: onboarding → Casa/Dono/Ritrovo/Fiducia, corpi Figma, `Em` bacheca/mappa/calendario/enciclopedia, Avanti non marca (reload resta su Casa), Salta → bacheca, niente chrome. Contratto statico: `apps/mobile/src/data/__tests__/introduzione.contract.test.ts` |
| Già vista | **pass e2e** | sessione `introSeen: true` → bacheca, heading Casa assente; `/onboarding` mostra «Sei già dentro» |
| Rilettura | **pass e2e** | profilo → `Rivedi l’introduzione` → Casa; ultimo passo `Torna al profilo`; Salta e primario tornano al profilo; segno resta (ingresso successivo in bacheca) |

Backend (non riosservato in questo giro; copertura già in API/dominio dal giro precedente): `introSeen` in sessione; `PATCH` `false` ignorato.

## Scostamenti visivi

Runtime web **eseguito** sui testi e sul flusso, non pixel-perfect vs telai Figma `2063:2128`–`2063:2360`. Native iOS/Android non eseguito.

Copy e titoli allineati ai telai (Casa/Dono/Ritrovo/Fiducia). Illustrazioni via `SvgXml` + XML in `src/ui/svg/*`. Titoli passo con `DisplayTitle` 28 Inter. `Type/Title` 22 resta su `Title` per le altre pagine.

## Test aggiornati

- `apps/mobile/src/data/__tests__/introduzione.contract.test.ts` — asserzione su `LocalSvg`: `SvgXml`, `xml: string`, niente `Image.resolveAssetSource`
- `e2e/introduzione.spec.ts` — non modificato in questo giro (già allineato ai testi Figma)

## Non verificato

Pixel-perfect vs Figma su web; native iOS/Android; deploy live Fly.io / EAS Hosting; secret; schema su Supabase. `us-infra` On Hold.

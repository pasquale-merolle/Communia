# US Pagine · 10 Introduzione

- id: `us-10`
- stato: In Review
- blocked_by: `us-libreria` (chiusa); rilascio: `us-infra`
- Figma: [Pagine · 10](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-?node-id=2061-2103) `2061:2103`
- Rotte: `/introduzione`
- Spec: [`2026-12-04-introduzione-design.md`](../superpowers/specs/2026-12-04-introduzione-design.md)
- Rilascio: dipende da `us-infra`

## Descrizione

Quattro passi al primo ingresso, senza tab, menu né hero fotografico. Il segno `introSeen` sta nella sessione.

## Criteri di accettazione

- Quattro schermate e testi dei telai Figma (Casa, Dono, Ritrovo, Fiducia).
- Telaio proprio, non `GuestTemplate` né `AppTemplate`.
- Se il segno manca, la prima meta interna è `/introduzione`.

## Task

### ✅ design — Done

Descrizione: quattro passi nel file e spec.

Criteri: spec riallineata ai telai (Casa/Dono/Ritrovo/Fiducia); canvas non toccato.

Output: [`2026-12-04-introduzione-design.md`](../superpowers/specs/2026-12-04-introduzione-design.md); pagina 10 Figma (già nel file).

### frontend — In Review

Descrizione: rotta `/introduzione`.

Criteri: quattro passi; nessun chrome; rispetto `introSeen`.

Output: `app/introduzione.tsx`.

### backend — In Review

Descrizione: segno in sessione.

Criteri: `introSeen` in `GET /v1/session` e aggiornamento sul profilo.

Output: campo sessione.

### qa — In Review

Descrizione: prima volta, già vista, rilettura; poi remoto.

Criteri: i tre stati della spec; testi Figma Casa/Dono/Ritrovo/Fiducia; remoto dopo infra.

Output: [`2026-12-06-introduzione-qa.md`](../superpowers/specs/2026-12-06-introduzione-qa.md); e2e locale 5/5 (Casa/Dono/Ritrovo/Fiducia, tre stati); remoto no.

### ❌ devops — Won't Do

Descrizione: nessun cambio pipeline proprio.

Criteri: confermato.

Output: —.

## Log

| Data | Ruolo | Da | A | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-04 | design | In Progress | Done | Spec introduzione |
| 2026-12-05 | frontend | In Progress | In Review | Rotta nel client |
| 2026-12-05 | backend | In Progress | In Review | Segno in sessione |
| 2026-12-06 | qa | Backlog | Ready for Dev | FE/BE in In Review |
| 2026-12-05 | devops | Discovery | Won't Do | Nessun cambio pipeline proprio |
| 2026-12-06 | orchestratore | — | — | Flusso già in In Review. QA In Progress: prima volta, già vista, rilettura. Remoto no (us-infra On Hold). |
| 2026-12-06 | qa | In Progress | In Review | Tre stati locali pass. Scostamenti visivi espliciti (figure geometriche, lead=Body, titolo 22). Remoto no. FE/BE restano In Review. |
| 2026-12-06 | orchestratore | — | In Review | US In Review (FE/BE/QA). README rigenerato. Ready for Test dopo us-infra. |
| 2026-12-06 | orchestratore | frontend In Review | In Progress | Allineamento Figma: SVG logo e Illu/Intro in assets; titoli 28 Inter, wordmark Type/Display 28, copy telai. |
| 2026-12-06 | frontend | In Progress | In Review | Telai Figma: SVG locali, DisplayTitle 28, copy Casa/Dono/Ritrovo/Fiducia, LogoEsteso 36+Display. lint e typecheck ok. |
| 2026-12-06 | orchestratore | qa In Review | In Progress | FE riallineato a Figma; QA riapre e2e e criteri visivi. |
| 2026-12-06 | qa | In Review | In Progress | e2e ko: Image.resolveAssetSource su web (LocalSvg). Test/lint/typecheck ok. |
| 2026-12-06 | orchestratore | frontend In Review | In Progress | Review ko: crash Expo web SVG. Stesso task, niente ticket nuovo. |
| 2026-12-06 | qa | In Progress | In Progress | e2e fail: Expo web `Image.resolveAssetSource is not a function` (LocalSvg). Test/lint/typecheck mobile pass. FE da rimettere In Progress. Remoto no. |
| 2026-12-06 | frontend | In Progress | In Review | LocalSvg su SvgXml + XML in `src/ui/svg/*` (da assets Figma). Niente Image.resolveAssetSource. lint, typecheck, e2e 5/5. |
| 2026-12-06 | qa | In Progress | In Review | e2e 5/5 (Casa/Dono/Ritrovo/Fiducia, tre stati). Crash SVG assente. test/lint/typecheck mobile pass. Remoto no. |
| 2026-12-06 | orchestratore | — | In Review | US In Review. README: testi Figma Casa/Dono/Ritrovo/Fiducia. |
| 2026-12-06 | orchestratore | design Done | In Progress | Riallineare spec introduzione ai telai Figma. Non toccare il canvas. |
| 2026-12-06 | orchestratore | design Done | In Progress | Riallineare spec introduzione ai telai Figma. Non toccare il canvas. |
| 2026-12-06 | design | In Progress | Done | Spec riallineata ai telai (Casa/Dono/Ritrovo/Fiducia, DisplayTitle 28, niente lead). Canvas non toccato. |
| 2026-12-06 | orchestratore | — | In Review | Spec e atomic DisplayTitle. README. FE/BE/QA restano In Review. |

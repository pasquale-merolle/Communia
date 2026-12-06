# US Pagine · 09 Scambi

- id: `us-09`
- stato: Ready for Dev
- blocked_by: `us-libreria` (chiusa)
- Figma: [Pagine · 09](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-?node-id=2014-1985) `2014:1985`
- Rotte: `/scambio-concluso`, `/concludi`
- Rilascio: dipende da `us-infra`

## Descrizione

Chiudere uno scambio e vedere gli scambi già conclusi.

## Criteri di accettazione

- Coppia mobile/desktop per elenco e concludi.
- Riga Scambi nel chrome (US Chrome) punta qui; n = 0 ha stato vuoto.
- Telaio `AppTemplate`.

## Task

### design — Done

Descrizione: telai scambi conclusi e concludi nel file.

Criteri: spec navigazione per la riga; telai pagina 09.

Output: telai Figma.

### frontend — In Review

Descrizione: rotte elenco e concludi.

Criteri: vuoto se n = 0; pezzi atomic.

Output: `app/scambio-concluso.tsx`, `app/concludi.tsx`.

### backend — In Review

Descrizione: scambi in API.

Criteri: `/v1/exchanges` in contratto.

Output: endpoint exchanges.

### qa — Ready for Dev

Descrizione: concludi, elenco, vuoto; poi remoto.

Criteri: principale e n = 0; remoto dopo infra.

Output: test remoto no.

### ❌ devops — Won't Do

Descrizione: nessun cambio pipeline proprio.

Criteri: confermato.

Output: —.

## Log

| Data | Ruolo | Da | A | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-04 | design | In Progress | Done | Scambi nella spec navigazione |
| 2026-12-05 | frontend | In Progress | In Review | Rotte nel client |
| 2026-12-05 | backend | In Progress | In Review | Contratto backend |
| 2026-12-06 | qa | Backlog | Ready for Dev | FE/BE in In Review |
| 2026-12-05 | devops | Discovery | Won't Do | Nessun cambio pipeline proprio |

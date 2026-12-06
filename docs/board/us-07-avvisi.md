# US Pagine · 07 Avvisi

- id: `us-07`
- stato: Ready for Dev
- blocked_by: `us-libreria` (chiusa)
- Figma: [Pagine · 07](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-?node-id=2014-1982) `2014:1982`
- Rotte: `/avvisi`
- Rilascio: dipende da `us-infra`

## Descrizione

Elenco avvisi della persona, badge `goldenrod` sul disco.

## Criteri di accettazione

- Coppia mobile/desktop.
- Stato vuoto previsto dalla spec visiva.
- Badge conta avvisi non letti.

## Task

### design — Done

Descrizione: telai avvisi nel file.

Criteri: coppia 390×844 / 1280×800.

Output: telai Figma.

### frontend — In Review

Descrizione: rotta `/avvisi`.

Criteri: `AppTemplate`; vuoto; badge sul disco.

Output: `app/avvisi.tsx`.

### backend — In Review

Descrizione: avvisi in API.

Criteri: `GET /v1/alerts` (anche in board).

Output: endpoint alerts.

### qa — Ready for Dev

Descrizione: elenco, vuoto, badge; poi remoto.

Criteri: principale e vuoto; remoto dopo infra.

Output: test remoto no.

### ❌ devops — Won't Do

Descrizione: nessun cambio pipeline proprio.

Criteri: confermato.

Output: —.

## Log

| Data | Ruolo | Da | A | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-03 | design | In Progress | Done | Telai nel file |
| 2026-12-05 | frontend | In Progress | In Review | Rotta nel client |
| 2026-12-05 | backend | In Progress | In Review | Contratto backend |
| 2026-12-06 | qa | Backlog | Ready for Dev | FE/BE in In Review |
| 2026-12-05 | devops | Discovery | Won't Do | Nessun cambio pipeline proprio |

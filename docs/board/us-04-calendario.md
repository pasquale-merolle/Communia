# US Pagine · 04 Calendario

- id: `us-04`
- stato: Ready for Dev
- blocked_by: `us-libreria` (chiusa)
- Figma: [Pagine · 04](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-?node-id=2014-1976) `2014:1976`
- Rotte: `/calendario`, `/evento-nuovo`
- Rilascio: dipende da `us-infra`

## Descrizione

Calendario della comunità e creazione di un evento.

## Criteri di accettazione

- Coppia mobile/desktop per elenco e nuovo evento.
- Tab Calendario accesa su entrambe le rotte.
- Form nuovo evento con pezzi Field/Button atomic.

## Task

### design — Done

Descrizione: telai calendario e nuovo evento nel file.

Criteri: node nuovo evento `3:1206` / `3:1242` come da contratto frontend.

Output: telai Figma.

### frontend — In Review

Descrizione: rotte calendario e nuovo evento.

Criteri: `AppTemplate`; tab Calendario.

Output: `app/calendario.tsx`, `app/evento-nuovo.tsx`.

### backend — In Review

Descrizione: eventi in API.

Criteri: `/v1/events` in `docs/api/v1.md`.

Output: endpoint events.

### qa — Ready for Dev

Descrizione: elenco, nuovo, vuoto; poi remoto.

Criteri: principale e form errore; remoto dopo infra.

Output: test remoto no.

### ❌ devops — Won't Do

Descrizione: nessun cambio pipeline proprio.

Criteri: confermato.

Output: —.

## Log

| Data | Ruolo | Da | A | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-03 | design | In Progress | Done | Telai nel file |
| 2026-12-05 | frontend | In Progress | In Review | Rotte nel client |
| 2026-12-05 | backend | In Progress | In Review | Contratto backend |
| 2026-12-06 | qa | Backlog | Ready for Dev | FE/BE in In Review |
| 2026-12-05 | devops | Discovery | Won't Do | Nessun cambio pipeline proprio |

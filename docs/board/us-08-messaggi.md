# US Pagine · 08 Messaggi

- id: `us-08`
- stato: Ready for Dev
- blocked_by: `us-libreria` (chiusa)
- Figma: [Pagine · 08](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-?node-id=2014-1973) `2014:1973`
- Rotte: `/chat`, `/chat/[id]`
- Rilascio: dipende da `us-infra`

## Descrizione

Lista conversazioni e thread. Su desktop, lista e thread affiancati.

## Criteri di accettazione

- Coppia mobile/desktop; desktop lista | thread.
- Stato lista vuota.
- `ChatRow` con iniziale, non foto paesaggio.

## Task

### design — Done

Descrizione: telai lista e thread nel file.

Criteri: coppia 390×844 / 1280×800.

Output: telai Figma.

### frontend — In Review

Descrizione: rotte lista e thread.

Criteri: `AppTemplate`; layout desktop a due colonne.

Output: `app/chat/`.

### backend — In Review

Descrizione: thread in API.

Criteri: `/v1/threads` in contratto.

Output: endpoint threads.

### qa — Ready for Dev

Descrizione: lista, thread, vuoto; poi remoto.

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
| 2026-12-05 | frontend | In Progress | In Review | Rotte nel client |
| 2026-12-05 | backend | In Progress | In Review | Contratto backend |
| 2026-12-06 | qa | Backlog | Ready for Dev | FE/BE in In Review |
| 2026-12-05 | devops | Discovery | Won't Do | Nessun cambio pipeline proprio |

# US Pagine · 03 Mappa

- id: `us-03`
- stato: Ready for Dev
- blocked_by: `us-libreria` (chiusa)
- Figma: [Pagine · 03](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-?node-id=2014-1970) `2014:1970`
- Rotte: `/mappa`
- Rilascio: dipende da `us-infra`

## Descrizione

Mappa dei vicini e dei luoghi, pin `goldenrod`, tab Mappa accesa.

## Criteri di accettazione

- Coppia mobile/desktop.
- Pin di identità piccoli, non un secondo marchio.
- Posizione della persona aggiornabile.

## Task

### design — Done

Descrizione: telai mappa nel file Figma.

Criteri: coppia 390×844 / 1280×800; foto ciclo spec visiva.

Output: telai Figma.

### frontend — In Review

Descrizione: rotta `/mappa` con `AppTemplate`.

Criteri: pin `goldenrod`; tab Mappa.

Output: `app/mappa.tsx`.

### backend — In Review

Descrizione: aggiornare il punto della persona.

Criteri: `PATCH /v1/people/me` in contratto.

Output: endpoint people me.

### qa — Ready for Dev

Descrizione: mappa, pin, errore rete; poi remoto.

Criteri: principale e assenza posizione; remoto dopo infra.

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

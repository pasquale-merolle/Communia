# US Pagine · 10 Introduzione

- id: `us-10`
- stato: Ready for Dev
- blocked_by: `us-libreria` (chiusa)
- Figma: [Pagine · 10](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-?node-id=2061-2103) `2061:2103`
- Rotte: `/introduzione`
- Spec: [`2026-12-04-introduzione-design.md`](../superpowers/specs/2026-12-04-introduzione-design.md)
- Rilascio: dipende da `us-infra`

## Descrizione

Quattro passi al primo ingresso, senza tab, menu né hero fotografico. Il segno `introSeen` sta nella sessione.

## Criteri di accettazione

- Quattro schermate e testi della spec introduzione.
- Telaio proprio, non `GuestTemplate` né `AppTemplate`.
- Se il segno manca, la prima meta interna è `/introduzione`.

## Task

### design — Done

Descrizione: quattro passi nel file e spec.

Criteri: illustrazioni Scambi e Cerchio come da spec; niente tab/menu/hero.

Output: spec introduzione; pagina 10 Figma.

### frontend — In Review

Descrizione: rotta `/introduzione`.

Criteri: quattro passi; nessun chrome; rispetto `introSeen`.

Output: `app/introduzione.tsx`.

### backend — In Review

Descrizione: segno in sessione.

Criteri: `introSeen` in `GET /v1/session` e aggiornamento sul profilo.

Output: campo sessione.

### qa — Ready for Dev

Descrizione: prima volta, già vista, rilettura; poi remoto.

Criteri: i tre stati della spec; remoto dopo infra.

Output: test remoto no.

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

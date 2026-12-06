# US Pagine · 02 Bacheca

- id: `us-02`
- stato: Ready for Dev
- blocked_by: `us-libreria` (chiusa)
- Figma: [Pagine · 02](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-?node-id=2014-1967) `2014:1967`
- Rotte: `/bacheca`, `/annuncio/[id]`, `/nuovo`
- Rilascio: dipende da `us-infra`

## Descrizione

Feed degli annunci, dettaglio e pubblicazione di un nuovo avviso, sul telaio `AppTemplate`.

## Criteri di accettazione

- Coppia mobile/desktop per bacheca, dettaglio, nuovo.
- Stato bacheca vuota sullo stesso telaio.
- Card `NoticeCard` con foto `Illu/Orto`; cerca e filtri sul client.
- Tab Bacheca accesa.

## Task

### design — Done

Descrizione: telai bacheca, dettaglio, nuovo e vuoto nel file.

Criteri: scroll 0 e scroll in basso sulla bacheca mobile; stati extra non sono US.

Output: telai Figma.

### frontend — In Review

Descrizione: tre rotte sul client con pezzi atomic.

Criteri: `AppTemplate`; vuoto; nessun className copiato dalle card.

Output: `app/bacheca.tsx`, `app/annuncio/[id].tsx`, `app/nuovo.tsx`.

### backend — In Review

Descrizione: lettura board e scrittura nuovo annuncio.

Criteri: `GET /v1/board` (o notices/people); taglio locale coperto.

Output: API board.

### qa — Ready for Dev

Descrizione: percorso bacheca e vuoto; poi remoto.

Criteri: principale, vuoto, errore rete; remoto dopo infra.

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
| 2026-12-05 | backend | In Progress | In Review | GET board / notices |
| 2026-12-05 | qa | Backlog | Ready for Dev | Slice locale; remoto no |
| 2026-12-05 | devops | Discovery | Won't Do | Nessun cambio pipeline proprio |
| 2026-12-06 | orchestratore | — | — | Board: QA Ready for Dev |

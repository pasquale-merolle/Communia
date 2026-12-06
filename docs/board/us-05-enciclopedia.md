# US Pagine · 05 Enciclopedia

- id: `us-05`
- stato: Ready for Dev
- blocked_by: `us-libreria` (chiusa)
- Figma: [Pagine · 05](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-?node-id=2014-1988) `2014:1988`
- Rotte: `/enciclopedia`, `/enciclopedia/[id]`
- Rilascio: dipende da `us-infra`

## Descrizione

Conoscenza condivisa: elenco voci e pagina voce.

## Criteri di accettazione

- Coppia mobile/desktop per elenco e voce.
- Tab Enciclopedia accesa.
- Non è un kit o una wiki generica: testi e telaio del file.

## Task

### design — Done

Descrizione: telai elenco e voce nel file.

Criteri: id `3:1676` / `3:1627` e desktop come da contratto frontend.

Output: telai Figma.

### frontend — In Review

Descrizione: rotte elenco e voce.

Criteri: `AppTemplate`; pezzi atomic.

Output: `app/enciclopedia/`.

### backend — In Review

Descrizione: voci in API.

Criteri: `/v1/encyclopedia` in contratto.

Output: endpoint encyclopedia.

### qa — Ready for Dev

Descrizione: elenco, voce, vuoto; poi remoto.

Criteri: principale; remoto dopo infra.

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

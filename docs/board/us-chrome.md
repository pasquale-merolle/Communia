# US Chrome

- id: `us-chrome`
- stato: Done
- blocked_by: `us-libreria` (chiusa)

Spec: [`2026-12-04-navigazione-menu-design.md`](../superpowers/specs/2026-12-04-navigazione-menu-design.md). Figma `MAiPWb7RDOpLfy7fiCC0ui`. Il rilascio in prod dipende ancora da `us-infra`.

## Descrizione

Tab sul telefono, sidebar sul tavolo, hero fotografico, disco del menu della persona e riga Scambi conclusi, una sola volta, non ricopiati in ogni pagina.

## Criteri di accettazione

- Quattro sezioni in tab/sidebar (Bacheca, Mappa, Calendario, Enciclopedia).
- `lg` = 1024: sotto tab, da 1024 sidebar.
- Disco menu e azioni foto come da spec navigazione.
- Un marchio per schermata; `goldenrod` solo su segni, pin, disco, badge.

## Task

### design — Done

Descrizione: chiudere chrome e menu nel file Figma e nella spec navigazione.

Criteri:

- Spec navigazione con tab, sidebar, hero, disco, riga Scambi.
- Telai menu aperto nel file.

Output: spec navigazione; chrome nel file.

### frontend — Done

Descrizione: implementare chrome nei template e nel layout Expo.

Criteri:

- Tab, sidebar, hero, disco usano i pezzi atomic, non className copiati in ogni pagina.
- Breakpoint 1024.

Output: pezzi chrome in `src/ui/` e layout.

### ❌ backend — Won't Do

Descrizione: il chrome non ha endpoint propri (il badge avvisi è della US Avvisi).

Criteri: confermato che non serve API solo per il telaio.

Output: —.

### qa — Done

Descrizione: verificare chrome nella passata atomic.

Criteri: lint/typecheck e telaio rispetto alla spec navigazione.

Output: copertura in [`2026-12-05-atomic-design-qa.md`](../superpowers/specs/2026-12-05-atomic-design-qa.md).

### ❌ devops — Won't Do

Descrizione: nessun cambio pipeline proprio.

Criteri: confermato.

Output: —.

## Log

| Data | Ruolo | Da | A | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-04 | design | In Progress | Done | Spec navigazione |
| 2026-12-05 | frontend | In Progress | Done | Chrome NativeWind |
| 2026-12-05 | backend | Discovery | Won't Do | Nessun endpoint dedicato |
| 2026-12-05 | qa | In Progress | Done | Passata atomic |
| 2026-12-05 | devops | Discovery | Won't Do | Nessun cambio pipeline |
| 2026-12-06 | orchestratore | — | — | Board: US chiusa; rilascio con us-infra |

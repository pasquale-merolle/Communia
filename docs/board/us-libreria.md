# US Libreria componenti

- id: `us-libreria`
- stato: Done
- blocked_by: —

Spec: [`2026-12-05-atomic-design.md`](../superpowers/specs/2026-12-05-atomic-design.md). File Figma `MAiPWb7RDOpLfy7fiCC0ui`. Chrome e le pagine dipendono da questa US.

## Descrizione

I pezzi del sistema visivo (`A · Atomi` … `D · Template`) hanno lo stesso nome in Figma e in `apps/mobile/src/ui/`, così le schermate si compongono da istanze, non da copie.

## Criteri di accettazione

- Inventario atomic in spec e master A–D nel file Figma.
- Cartelle `atoms` / `molecules` / `organisms` / `templates` allineate ai nomi Figma.
- `Type/*` (Display, Title, Body, Meta, Label, Button) sono atomi; Inter in UI, PT Serif solo wordmark.
- Pagine 01–10 usano istanze, non `detachInstance`.
- Nessun kit Material, nessuna quinta tab.

## Task

### design — Done

Descrizione: chiudere i master A–D e la spec atomic sul file Figma.

Criteri:

- Spec `2026-12-05-atomic-design.md` con mapping Figma → codice.
- Master in `A · Atomi` … `D · Template`; `Type/*` come atomi.

Output: inventario e spec atomic.

### frontend — Done

Descrizione: implementare i pezzi NativeWind nelle cartelle `src/ui/`.

Criteri:

- Nomi uguali alla tabella atomic.
- Nessun atomo definito dentro `app/`.

Output: `src/ui/atoms|molecules|organisms|templates/`.

### ❌ backend — Won't Do

Descrizione: nessun contratto HTTP per i pezzi UI.

Criteri: confermato che non serve API.

Output: —.

### qa — Done

Descrizione: verificare pezzi e tipo contro la spec atomic.

Criteri:

- Lint e typecheck passano.
- File esito QA; scostamenti espliciti (foto profilo differita).

Output: [`2026-12-05-atomic-design-qa.md`](../superpowers/specs/2026-12-05-atomic-design-qa.md).

### ❌ devops — Won't Do

Descrizione: la libreria non cambia pipeline.

Criteri: confermato che non serve EAS/Fly/segreti.

Output: —.

## Log

| Data | Ruolo | Da | A | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-05 | design | In Progress | Done | Spec atomic e file Figma |
| 2026-12-05 | frontend | In Progress | Done | Pezzi NativeWind allineati ai master |
| 2026-12-05 | backend | Discovery | Won't Do | Nessun cambio API |
| 2026-12-05 | qa | In Progress | Done | Lint e typecheck; foto profilo differita |
| 2026-12-05 | devops | Discovery | Won't Do | Nessun cambio pipeline |
| 2026-12-06 | orchestratore | — | — | Board: US chiusa come fondazione |

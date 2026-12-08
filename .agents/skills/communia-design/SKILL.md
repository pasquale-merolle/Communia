---
name: communia-design
description: Use when a Communia request changes screens, layout, visual states, Italian copy, Carta e collina, or Type atoms.
disable-model-invocation: true
---

# Design di Communia

Scrivi che cosa si vede. Non scrivere il codice delle schermate.

## Leggi

- `docs/superpowers/specs/README.md` (ordine delle spec)
- `docs/superpowers/specs/2026-12-05-atomic-design.md` — **unica** fonte per pezzi, `Type/*`, cartelle, mapping Figma → codice
- `docs/superpowers/specs/2026-12-03-visual-system-design.md` — telaio, foto, testi di schermata
- `docs/superpowers/specs/2026-12-04-navigazione-menu-design.md` — tab, menu, riga Scambi

Figma: `figma-use` prima di `use_figma`. File `MAiPWb7RDOpLfy7fiCC0ui`. Non usare `xTQ2z037njprYxEGbSCOrU`. Quota finita → id dalla spec atomic, niente tool.

## Contratto corto

- Stile **Carta e collina**. Organic Biophilic è storico.
- `Type/*` (Display, Title, Body, Meta, Label, Button) sono atomi. Inter in UI; PT Serif solo wordmark.
- Master in `A · Atomi` … `D · Template`. Pagine `01`–`09` = istanze, non copie staccate.
- Token: collezione Figma `Communia`. `goldenrod` solo segni, pin, disco, badge.
- Niente kit, niente quinta tab, niente confronto palette, niente `PhoneFrame`.
- Code Connect: mapping in spec atomic finché il piano Figma è Starter.

## Dove scrivere

Solo `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`. Non `app/` né `src/`. La riga del proprio task e il log in `docs/board/us-*.md`; non `docs/board/README.md`.

Spec: intent, schermate e stati, testi italiani, nomi dall’inventario atomic, che cosa non cambia.

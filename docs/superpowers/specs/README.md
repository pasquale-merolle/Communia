# Specifiche

Il file Figma è l’unica fonte visiva. Le spec di questa cartella sono la lettura del file. Se una spec dissente dal file, si aggiorna la spec.

[`2026-12-05-frontend-contratto.md`](2026-12-05-frontend-contratto.md) è ciò che il client implementa. [`2026-12-05-backend-contratto.md`](2026-12-05-backend-contratto.md) è ciò che i dati delle schermate chiedono; gli endpoint restano [`docs/api/v1.md`](../../api/v1.md). Il contratto non si ricopia qui.

1. **Contratto frontend** — [`2026-12-05-frontend-contratto.md`](2026-12-05-frontend-contratto.md)  
   Pagine `Pagine · 01`–`10`, rotte Expo, template, stati. Stile **Carta e collina**.

2. **Foto, testi, breakpoint** — [`2026-12-03-visual-system-design.md`](2026-12-03-visual-system-design.md)  
   Hero, ciclo foto, testi di schermata, breakpoint 1024px.

3. **Navigazione** — [`2026-12-04-navigazione-menu-design.md`](2026-12-04-navigazione-menu-design.md)  
   Tab, menu della persona, riga Scambi conclusi.

4. **Pezzi** — [`2026-12-05-atomic-design.md`](2026-12-05-atomic-design.md)  
   `Type/*`, cartelle `src/ui/…`, mapping Figma → codice, `GuestTemplate` / `AppTemplate`.

5. **Introduzione** — [`2026-12-04-introduzione-design.md`](2026-12-04-introduzione-design.md)  
   Quattro passi e i loro testi. È nel contratto frontend (`/introduzione`).

6. **Dati delle schermate** — [`2026-12-05-backend-contratto.md`](2026-12-05-backend-contratto.md)  
   Che cosa ogni schermata legge e scrive. Gli endpoint sono in `docs/api/v1.md`.

7. **Mappa** — [`2026-12-07-mappa-design.md`](2026-12-07-mappa-design.md)  
   Overlay, pin avatar e tipo, tooltip/pannello, percorso, copy «posizione».

8. **Cerchio** — [`2026-12-08-cerchio-design.md`](2026-12-08-cerchio-design.md)  
   Proposta e conferma scambio, annunci aperti/chiusi, bacheca e reputazione senza «zero su cinque».

9. **Comunità** — [`2026-12-08-comunita-design.md`](2026-12-08-comunita-design.md)  
   Più comunità, persona unica, ruolo per appartenenza, invito legato, secondo invito da avvisi, switch nel menu, creazione per referente.

File Figma: [Communia — sistema visivo (Copy)](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-) (`fileKey` `MAiPWb7RDOpLfy7fiCC0ui`, pagina `Schermate` `0:1`). Non usare `xTQ2z037njprYxEGbSCOrU`.

Non è una schermata: **architettura degli agenti** — [`2026-12-03-agent-architecture-design.md`](2026-12-03-agent-architecture-design.md).

**Tracciamento** (US, task, stati, board): [`2026-12-06-work-tracking.md`](2026-12-06-work-tracking.md). Situazione: [`docs/board/README.md`](../../board/README.md).

**Pubblicare** (Fly + EAS, push su `main`): [`docs/deploy.md`](../../deploy.md).

## Tolte

- 4 dicembre 2026: polish visivo e chrome NativeWind del 3 dicembre (colonna 430px, cinque tab, prova).
- 5 dicembre 2026: tabellone confronto palette (`2026-12-05-confronto-palette-ui-design.md`). Organic Biophilic è nome storico, non contratto. Non si ricrea `11 · Confronto`.

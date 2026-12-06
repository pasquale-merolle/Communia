# Communia: tracciamento per feature

Data: 6 dicembre 2026  
Stato: contratto di processo per persona e agenti.  
Indice spec: [`README.md`](README.md). Board viva: [`docs/board/`](../../board/README.md).

Non sostituisce lo stack né i confini di cartella. Architettura ruoli: [`2026-12-03-agent-architecture-design.md`](2026-12-03-agent-architecture-design.md).

## Intent

Il lavoro si traccia per **feature**. La fonte visiva delle US di prodotto è il file Figma del sistema visivo. Ogni User Story si spezza in task assegnati ai ruoli. Lo stato vive nel repository, così ogni ruolo aggiorna il proprio task e l’orchestratore può delegare il passo successivo.

## Non-goals

- Jira o GitHub Projects come fonte di verità.
- Un webhook che avvia gli agenti da solo.
- Implementare schermate in questo documento.

## Anti-goals

- Due board (issue GitHub + file) con stati diversi.
- Un bug ticket per ogni review o test fallito.
- Far partire frontend o backend prima che il design della stessa US sia uscito da In Review (salvo Won't Do sul design).

## Gerarchia

1. **User Story** — un incremento visibile o una fondazione. File in `docs/board/us-*.md`.
2. **Task** — una riga nella US, un ruolo. Non si crea un file per task.

Fondazioni (prima delle schermate):

| id | US | Dipendono da questa |
| --- | --- | --- |
| `us-libreria` | Libreria componenti (`A · Atomi` … `D · Template`) | Chrome e tutte le pagine |
| `us-infra` | Infrastruttura (repo, ambienti, pipeline, segreti) | Colonne di **rilascio** delle altre US |

Poi prodotto:

| id | US | Fonte |
| --- | --- | --- |
| `us-chrome` | Tab, sidebar, hero, menu della persona | [`2026-12-04-navigazione-menu-design.md`](2026-12-04-navigazione-menu-design.md) |
| `us-01` … `us-10` | `Pagine · 01`–`10` | [`2026-12-05-frontend-contratto.md`](2026-12-05-frontend-contratto.md) |

Una US di prodotto = **una pagina Figma**, non una coppia di telaio e non un atomo. Stati extra (porta senza codice, bacheca vuota, menu aperto) sono **criteri di accettazione** della stessa US. Chrome non si ricopia in ogni pagina.

Non è una US: inventario `A`–`D` spezzato pezzo per pezzo, ADR, skill, questo processo.

## Template task

Ogni US nasce con:

| Task | Dipende da | Output |
| --- | --- | --- |
| design | — | Frame o componenti sul file Figma `MAiPWb7RDOpLfy7fiCC0ui` **e** spec in `docs/superpowers/specs/`. Spike: stesso task, esito «migliorare / allargare». |
| frontend | design almeno uscito da In Review (se il design non è Won't Do) | Codice nelle cartelle del ruolo, contro la spec |
| backend | design come sopra | `apps/api/`, `supabase/`, `docs/api/` come da spec |
| qa | frontend e backend non Won't Do almeno in In Review | Test, lint/typecheck, `docs/superpowers/specs/<data>-<topic>-qa.md` |
| devops | design, se serve infra | Pipeline, EAS, Fly, Docker, segreti. **Obbligatorio** su `us-infra`. |

Frontend e backend **in parallelo** solo se il data-contract è già in [`docs/api/v1.md`](../../api/v1.md) e [`2026-12-05-backend-contratto.md`](2026-12-05-backend-contratto.md). Altrimenti il backend (o uno spike di contratto) precede.

Se un ruolo non serve: il task esiste e va in **Won't Do** con motivo nel log. Non si cancella la riga.

Devops per **preparare** test può partire dopo il design. Il **taglio produzione** aspetta Ready for Prod della US.

## Stati

Nomi fissi. Due fasi.

**Lavoro:** Discovery → Backlog → Ready for Dev → In Progress → In Review

**Rilascio:** Ready for Test → In Test → Ready for Prod → Released → Done

Senza `us-infra` almeno in Ready for Test, le altre US **non** usano le colonne di rilascio (si fermano a In Review).

| Stato | Significato |
| --- | --- |
| Discovery | Ancora da definire |
| Backlog | Definito, non in coda di presa in carico |
| Ready for Dev | Lavorabile; il ruolo può prenderlo |
| In Progress | In carico |
| In Review | In review (spec, PR, o controllo prima del test remoto) |
| Ready for Test | Approvato in review, pronto o già sul remoto di test — QA non ha ancora chiuso In Test |
| In Test | QA sull’ambiente remoto di test |
| Ready for Prod | Test remoto passato; si può rilasciare |
| Released | In produzione |
| Done | Chiuso |
| Won't Do | Non si implementa |
| On Hold | Fermo (dipendenze, priorità, perimetro) |

**Won't Do** e **On Hold** da **qualsiasi** stato. Motivo nel log, stesso task.

**Review o test ko:** lo stesso task torna **In Progress**. Una riga di log (cosa, dove, criterio). Non si apre un altro task.

### Per ruolo

- **Design:** Discovery … In Review → Done. Non usa Ready for Test … Released.
- **Frontend / backend / devops:** lavoro e rilascio.
- **QA:** non Ready for Dev finché FE e BE non Won't Do o almeno In Review. In Test è il centro. Chiude in Done dopo Ready for Prod (o dopo Released se lo smoke in prod è nel compito).

### Stato della US

Derivato dai task che **non** sono Won't Do. Non si imposta a mano in conflitto con i figli.

- Se un figlio è On Hold → US On Hold.
- Altrimenti il più **indietro** nella sequenza Discovery … Done.
- Se un figlio torna In Progress, la US segue.

## Board nel repo

- Stato: `docs/board/us-*.md` (un file per US). Tabella task + log.
- Vista persona: [`docs/board/README.md`](../../board/README.md), **generata**. Non si modifica a mano.
- I ruoli scrivono solo la propria riga e il log nel file `us-*.md`. Non toccano il README.
- L’orchestratore crea i file US e **rigenera** il README dopo ogni cambio di stato.

### Protocollo

1. Non si delega un ruolo senza un suo task in **Ready for Dev** (QA: quando sbloccato, può essere Ready for Dev o In Progress secondo la tabella).
2. Il ruolo, a fine lavoro o su ko, aggiorna stato + log e restituisce all’orchestratore che cosa è cambiato e che cosa si sblocca.
3. L’orchestratore rilegge i `us-*.md`, sblocca i dipendenti (es. design Done → frontend e backend Ready for Dev se il contratto c’è), rigenera il README, delega il prossimo.
4. Un ruolo non avvia il compito di un altro ruolo.

### Report

Se la persona chiede la situazione, un report, la board o lo stato di sviluppo, l’orchestratore legge `docs/board/`, allinea il README se è indietro, e in chat mostra **la stessa lista**. Non un riassunto inventato.

Nel report (README e chat):

- US o task in **Done**: prefisso **✅**. In **Won't Do**: prefisso **❌**. Gli altri stati restano senza icona.
- Per ogni US: **descrizione** (una frase) e **criteri di accettazione**.
- Per ogni task: stato, **descrizione** e **criteri di accettazione**.

## File US

Intestazione: `id`, stato derivato, `blocked_by`, link Figma e spec. Sezione **Descrizione**. Sezione **Criteri di accettazione** (US). Poi un blocco per task (`### ruolo — stato`) con descrizione, criteri e output. Poi log (`Data`, `Ruolo`, `Da`, `A`, `Nota`).

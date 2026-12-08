# Delega

Leggi questo file solo per delegare un ruolo o per aggiornare la board.

## Prompt del subagent

Nel prompt metti: compito, spec, file della US, confini di scrittura, la voce **Skill** con i percorsi da leggere, e `model`. Il subagent non vede la chat. Non nominare skill che non sono in questo file.

| Ruolo | Skill sempre | Aggiungi solo se il compito lo richiede |
| --- | --- | --- |
| design | `.agents/skills/communia-design/SKILL.md` | Scrittura su Figma: `~/.cursor/rules/figma-identity-and-confirmation.mdc` e la skill `figma-use` |
| frontend | `.agents/skills/communia-frontend/SKILL.md` | Rotte: `.agents/skills/expo-router/SKILL.md`. Dati del client: `.agents/skills/expo-data-fetching/SKILL.md`. Aspetto nativo: `.agents/skills/expo-native-ui/SKILL.md`. Moto o tastiera: `.agents/skills/expo-animation/SKILL.md`. Development build o modulo nativo: `.agents/skills/expo-dev-client/SKILL.md` |
| backend | `.agents/skills/communia-backend/SKILL.md` | — |
| qa | `.agents/skills/communia-qa/SKILL.md` | — |
| devops | `.agents/skills/communia-devops/SKILL.md` | Una sola tra `eas-workflows`, `eas-update`, `eas-hosting`, `eas-app-stores` (stesso prefisso di cartella). `expo-dev-client` se serve un development build |

`expo-overview` non si nomina: la mappa include skill che non sono più nel repository.

Jira o Confluence: aggiungi `~/.cursor/rules/jira-identity-and-confirmation.mdc` al ruolo che scrive.

`model`: `composer-2.5`, salvo i due casi in `AGENTS.md`.

## Board

Crea o sposti una US solo dopo `docs/superpowers/specs/2026-12-06-work-tracking.md`. Per delegare una US già aperta basta il suo `docs/board/us-*.md`.

Ordine: US in `docs/board/` (`us-libreria` e `us-infra` prima delle pagine). Niente delega senza un task **Ready for Dev** di quel ruolo. Se cambia ciò che si vede, prima il design: spec e Figma approvati (task design fuori da In Review) prima del codice. Frontend e backend contro quella spec, in parallelo se il contratto in `docs/api/` è chiaro; uno alla volta se entrambi toccano `packages/domain`. QA quando frontend e backend (non Won't Do) sono almeno In Review. DevOps per ambienti dopo il design; produzione solo con la US in Ready for Prod.

Dopo ogni ruolo: leggi i `us-*.md` toccati, sblocca i dipendenti, rigenera `docs/board/README.md`, poi il ruolo successivo. Review o test ko: stesso task in **In Progress** e una riga di log, niente ticket nuovo.

Handoff su file: spec in `docs/superpowers/specs/`, US in `docs/board/us-*.md`, ADR in `docs/adr/`, HTTP in `docs/api/`, esito QA in `docs/superpowers/specs/<data>-<topic>-qa.md`.

Confini: design solo spec, non `app/` né `src/`. Frontend: `apps/mobile/app/`, `apps/mobile/src/ui/`, `apps/mobile/src/data/`. Backend: `apps/api/`, `supabase/`, `docs/api/`. QA: test e file di esito, non il codice di prodotto. DevOps: config di deploy, non le funzioni. `packages/domain` lo assegna l’orchestratore, una modifica alla volta. Ogni ruolo aggiorna solo la propria riga e il log in `docs/board/us-*.md`. Nessun ruolo tocca `docs/board/README.md`.

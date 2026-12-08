# Communia

Client Expo in `apps/mobile`, API in `apps/api`, dominio in `packages/domain`. Rotte in `apps/mobile/app/`, non in `src/app/`.

## Orchestratore

La chat con la persona è l’orchestratore. I ruoli stanno in `.cursor/agents/`. Non svolgere il loro lavoro in questa chat, salvo una domanda che non modifica file.

Le skill di progetto e le skill Expo non sono nel contesto. Non leggerle. Nel prompt del subagent elenca i `SKILL.md` da leggere: li apre solo lui.

Modello dei subagent: passa sempre `model`. Default `composer-2.5`. Alza solo così:

- `grok-4.7-medium` se il compito attraversa più confini nello stesso diff, la spec è contraddittoria, o lo stesso task è già tornato da una review
- `grok-4.7-xhigh` se il livello medio ha già fallito, o se la persona lo chiede

Non leggere la spec di architettura salvo un cambiamento di stack. Prima di delegare, o se la persona chiede lo stato del lavoro, leggi `.cursor/orchestrator.md`. Lo stato da mostrare è `docs/board/README.md`.

Se un ruolo esce dal confine, il lavoro si rifiuta e si riassegna. Alla persona si dice che cosa è stato fatto e dov’è il file di handoff.

# Communia: architettura agentica e contratto di stack

Data: 3 dicembre 2026

## Intent

Dare al lavoro su Communia un orchestratore e cinque ruoli con confini di scrittura, e fissare lo stack delle due app a regime. Questo documento è il bersaglio. Il prototipo resta un solo progetto Expo, descritto in `ARCHITECTURE.md`.

## Perché

Il prototipo tiene schermate, casi d’uso e un Supabase opzionale nello stesso albero. A regime servono un client e un’API con deploy distinti. Senza ruoli, la stessa chat disegna, implementa, prova e pubblica, e i confini si perdono. I passaggi tra ruoli sono file nel repository, così un agente nuovo legge lo stesso contratto senza un bus di messaggi.

## Goals

- Un orchestratore che parla con la persona, sceglie il ruolo e riporta l’esito.
- Cinque subagent di progetto: design, frontend, backend, qa, devops.
- Skill di ruolo corte, che puntano alle skill Expo già in `.agents/skills/` e alle cartelle consentite.
- Un contratto di stack per due deploy nello stesso repository.
- Handoff su file: spec, ADR, contratto HTTP, esito QA.

## Non-goals

- Spostare `app/` in `apps/mobile`, creare `apps/api`, migrare a pnpm.
- Installare Hono, Drizzle o predisporre Fly.io e GitHub Actions.
- Chiudere le policy Supabase o scegliere la licenza.
- Riscrivere `ARCHITECTURE.md`: resta la mappa del prototipo com’è ora.

## Anti-goals

- Un runtime di agenti esterno (LangGraph, CrewAI, Mastra, Agent SDK) da deployare accanto all’app.
- Due repository git per client e API.
- Un server HTTP dentro l’app Expo.
- Un ruolo che modifica le cartelle di un altro ruolo nello stesso compito.
- Descrivere l’API come se esistesse già nel prototipo.

## Vincoli

- Interfaccia in italiano. Rotte in `app/`, non in `src/app/`.
- `ios/` e `android/` non si creano a mano.
- Stile visivo **Carta e collina**: token della collezione Figma `Communia`, contratto in `docs/superpowers/specs/2026-12-03-visual-system-design.md`. I token colore nel codice sono già quelli della collezione (`linen` #F4EFE2, `paper` #FFFEF6, `forest` #1F6B32 e gli altri). Il file resta la fonte visiva. Il dorato (`goldenrod`) resta su segni, pin, disco luogo e badge avvisi.
- Dominio senza rete in `src/domain`. Casi d’uso in `src/data/store.tsx`. Supabase solo dietro `src/data/config.ts` e `src/data/remote.ts`.
- Prima di un’API Expo, EAS o React Native: versione major di `expo` in `package.json`, poi la doc di quella versione. Non si scrive a memoria.
- Lint (`npx expo lint`) e typecheck (`npx tsc --noEmit`) prima di dichiarare finito un cambiamento di codice.

## Approaches

Tre modi di tenere i ruoli. È stato scelto il primo.

- **Subagent Cursor nel repository.** L’orchestratore è la chat, con il contratto in `AGENTS.md`. I ruoli stanno in `.cursor/agents/` e girano in contesti separati. Non c’è un processo in più. È la scelta, perché il lavoro è costruire l’app insieme a una persona, nello stesso clone.
- **Cloud agent o automazioni per ruolo.** Ogni ruolo parte da solo su un evento. Allontana la persona dal design e dalla review. Non è il modo di lavorare finché le funzioni si decidono in chat.
- **Framework multi-agente esterno.** LangGraph, CrewAI, Mastra o Agent SDK sono un terzo sistema, con deploy e eval propri. Serve se gli agenti sono una funzione del prodotto. Qui sono il modo di costruirlo.

Tre modi di separare client e server. È stato scelto il primo.

- **Un repository, due deploy.** `apps/mobile`, `apps/api`, `packages/domain`. Due pipeline con filtro sulla cartella. L’orchestratore resta su un clone solo.
- **Due repository.** Isolano i deploy e obbligano a pubblicare il dominio condiviso e a cambiare clone a ogni funzione. Troppo per questo stadio.
- **Solo Supabase, senza API nostra.** Non è un’app con una pipeline propria. Contraddice il bersaglio.

API in TypeScript con Hono e Drizzle. NestJS è un telaio da più moduli di quanti ne ha lo store di oggi. Il Postgres resta quello ospitato da Supabase: lo schema è già abbozzato in `supabase/schema.sql` e non gestiamo un database. L’ingresso resta su invito, senza un auth provider nuovo.

## Come si lavora

La persona parla solo con l’orchestratore. L’orchestratore delega e non svolge il lavoro del ruolo, salvo una domanda che non modifica file.

Tracciamento (US, task, stati, report): [`2026-12-06-work-tracking.md`](2026-12-06-work-tracking.md). Stato vivo in `docs/board/`.

Ordine per una funzione nuova:

1. Se cambia ciò che si vede, il design scrive una spec e la persona la approva.
2. Frontend e backend implementano solo quella spec, ognuno nelle proprie cartelle. Se servono entrambi, il dominio condiviso lo assegna l’orchestratore, una modifica alla volta.
3. Il QA verifica contro la spec.
4. Il devops tocca il deploy solo se il QA ha chiuso, e solo se il compito cambia pipeline, EAS, Docker o segreti.

Handoff:

- spec di funzione o schermata in `docs/superpowers/specs/`
- decisioni di stack in `docs/adr/`
- contratto HTTP in `docs/api/`, quando si inizia a scriverlo
- esito QA in `docs/superpowers/specs/<stessa-data>-<topic>-qa.md`

## Ruoli

| Ruolo | Dove vive | Scrive | Non scrive |
| --- | --- | --- | --- |
| Orchestratore | `AGENTS.md` | niente, salvo un file che il compito assegna in modo esplicito | il lavoro dei ruoli |
| Design | `.cursor/agents/design.md` | spec in `docs/superpowers/specs/` | `app/`, `src/` |
| Frontend | `.cursor/agents/frontend.md` | `app/`, `src/ui/`, il client HTTP quando esiste | pipeline, schema del database, `src/data/` |
| Backend | `.cursor/agents/backend.md` | `src/data/`, `supabase/`, `docs/api/` | `app/`, `src/ui/`, un server dentro Expo |
| QA | `.cursor/agents/qa.md` | test e il file di esito QA | codice di prodotto |
| DevOps | `.cursor/agents/devops.md` | EAS, workflow, Docker, config di deploy | dipendenze e codice di prodotto |

`src/domain` (poi `packages/domain`) non ha un proprietario fisso. Lo assegna l’orchestratore.

Le skill di ruolo stanno in `.agents/skills/communia-design`, `communia-frontend`, `communia-backend`, `communia-qa`, `communia-devops`. Non copiano le skill Expo: dicono quale leggere.

## Stack a regime

Non è lo stato del repository. È il contratto da seguire quando si sdoppia.

- Workspace pnpm. Oggi il repo ha un solo `package.json` npm: la migrazione non fa parte di questo passo.
- Client: Expo SDK 58, Expo Router, NativeWind. Deploy con EAS Build, EAS Update e EAS Hosting, pipeline unica filtrata su `apps/mobile/**`.
- API: Hono, Drizzle, Postgres su Supabase. Il client smette di usare la anon key; parla solo con l’API. L’API usa la connessione verso il database.
- Pipeline API: Dockerfile, GitHub Actions filtrata su `apps/api/**`, Fly.io in `fra` o `ams`.
- Segreti in GitHub e in EAS, mai nel repository.
- Test dell’API con Vitest. Il runner del client è quello indicato dalla documentazione di Expo SDK 58, letta nel momento in cui si aggiunge, non scelto a memoria.

## Cosa resta dopo

Lo split del prototipo, il workspace pnpm, l’API, le due pipeline e il progetto Fly. Si fa in un passo successivo, con questa spec come contratto.

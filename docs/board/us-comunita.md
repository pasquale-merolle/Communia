# US Comunità

- id: `us-comunita`
- stato: In Review
- blocked_by: —
- Figma: differito. Nessun telaio in questo giro. File di riferimento invariato: [Communia — sistema visivo (Copy)](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui) `MAiPWb7RDOpLfy7fiCC0ui`.
- Spec: `docs/superpowers/specs/2026-12-08-comunita-design.md`
- Rilascio: dipende da `us-infra`

## Descrizione

Communia passa da una comunità sola a più comunità. La persona ha un’identità unica e un’appartenenza per comunità, con un ruolo scelto in onboarding. L’invito vale solo per la comunità che lo emette. Un secondo invito si accetta dagli avvisi. In app si cambia la comunità attiva.

## Criteri di accettazione

- Esiste la comunità. I dati già presenti (persone, annunci, eventi, enciclopedia, messaggi, scambi, avvisi) restano in una sola comunità originale, leggibili come oggi.
- La persona è unica: nome, foto, racconto, `introSeen`. L’introduzione non si ripete a ogni comunità.
- L’appartenenza è per comunità: ruolo, luogo, punto sulla mappa, reputazione, ore, ingresso. Il profilo mostra e modifica luogo, punto, reputazione e ore dell’appartenenza attiva. Nome, foto e racconto restano della persona.
- Ruoli chiusi di questo taglio: `membro` e `referente`. Non se ne aggiungono altri. `memberKind` (`persona`, `associazione`, `impresa`, `gruppo`) resta il tipo di membro e non è il ruolo.
- Il ruolo si sceglie dopo aver accettato l’invito, prima di usare quella comunità. Non c’è un ruolo assegnato in silenzio. La stessa persona può essere referente in una comunità e membro in un’altra.
- Solo un referente, nella comunità in cui lo è, apre il flusso di creazione. Gli altri ruoli non vedono quel flusso e non possono creare. Chi crea una comunità ne è referente, senza invitare se stesso. Il flusso chiede almeno il nome. La comunità nuova nasce vuota: valgono gli stati vuoti già previsti.
- Un invito porta la comunità di chi lo emette (la comunità attiva di chi invita). Accettarlo fa entrare solo in quella comunità. Non unisce alle altre e non si può spendere su una comunità diversa.
- Il primo ingresso, senza sessione, resta porta → onboarding. In onboarding, dopo l’accettazione, si sceglie il ruolo di quella comunità.
- Con una sessione già aperta, un codice di un’altra comunità non crea una seconda persona. Diventa un avviso in `/avvisi`, accettabile da lì. Accettarlo aggiunge solo quella comunità e chiede il ruolo di quell’appartenenza. Segnare letto non fa entrare. Non c’è un rifiuto: l’avviso resta finché non si accetta.
- Un codice già usato, o un invito verso una comunità in cui si è già dentro, non crea una seconda appartenenza. Il testo di errore è chiaro.
- La persona cambia la comunità attiva tra quelle a cui appartiene, senza uscire dalla sessione. Lo switch porta sempre a `/bacheca`. Bacheca, mappa, calendario, enciclopedia, messaggi, scambi e inviti emessi mostrano solo la comunità attiva. Una rotta aperta prima dello switch non mostra dati di un’altra comunità.
- Gli avvisi operativi (messaggi, eventi, scambi) sono solo della comunità attiva. L’eccezione è l’invito pendente a un’altra comunità: resta in `/avvisi` finché non si accetta e, se non letto, conta nel badge.
- Il codice si consuma solo quando il ruolo di quell’appartenenza è salvato. Senza ruolo non si usano le schermate: si resta su `/scelta-ruolo`. Indietro non consuma l’invito e non crea una seconda persona. Reputazione e ore della comunità nuova partono da zero: non si copiano da un’altra appartenenza.
- Niente tab nuova, niente palette nuova, niente iscrizione aperta. Si riusano i pezzi già in libreria. Lo switch sta nel chrome già presente (menu della persona). Il punto esatto del flusso «nuova comunità» lo fissa la spec, visibile solo al referente della comunità attiva.
- Chiunque sia dentro una comunità può ancora invitare in quella comunità, come oggi. Il referente non è richiesto per invitare.

## Task

### design — Done

Descrizione: spec di comunità, ruoli, creazione, invito, secondo invito in avvisi, switch. Senza Figma.

Criteri: testi in italiano; stessi pezzi e stessa palette; nessuna tab nuova. Flussi, stati (vuoto, errore, già dentro, codice non valido) e copy. Per ogni schermata toccata: che cosa si legge e che cosa si scrive, in linguaggio di prodotto, senza inventare path HTTP. `memberKind` distinto dal ruolo. Indice delle spec aggiornato.

Output: `docs/superpowers/specs/2026-12-08-comunita-design.md`.

### frontend — In Review

Descrizione: schermate e client contro la spec e contro `docs/api/v1.md`, dopo che il backend ha pubblicato il contratto. Non parte in parallelo.

Criteri: creazione solo per il referente della comunità attiva; onboarding con scelta del ruolo dopo l’invito; avviso di secondo invito accettabile; switch della comunità attiva; contenuti della sola comunità attiva. Test del client sui percorsi sopra. Non modifica `packages/domain`, `apps/api/`, `supabase/`.

Output: `apps/mobile/app/`, `apps/mobile/src/ui/`, `apps/mobile/src/data/`.

### backend — In Review

Descrizione: comunità, appartenenze, invito legato alla comunità, sessione con comunità attiva. `packages/domain` è assegnato a questo task.

Criteri: le regole della US valgono nel dominio, uguali per store e API. I dati attuali migrano nella comunità originale. Il contratto in `docs/api/v1.md` precede il frontend. Test di dominio e API: creazione negata a un membro, invito che non attraversa comunità, secondo invito, switch, ruolo per appartenenza, comunità nuova vuota, dati originali ancora letti.

Output: `packages/domain`, `apps/api/`, `supabase/`, `docs/api/v1.md`.

### qa — In Review

Descrizione: verifica contro la spec, a frontend e backend almeno In Review.

Criteri: percorso principale, vuoto, errore, invito, secondo invito, switch, ruoli diversi, creazione negata. Non implementa la funzione. Esito in file.

Output: test e `docs/superpowers/specs/2026-12-08-comunita-qa.md`.

### ❌ devops — Won't Do

Descrizione: nessuno cambio di pipeline. Lo schema lo scrive il backend nel repo.

Criteri: nessun segreto nuovo.

Output: —.

## Log

| Data | Ruolo | Da | A | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-08 | orchestratore | — | Backlog | US aperta. Figma differito dalla persona. Dominio assegnato al backend, dopo la spec. Frontend dopo il contratto in `docs/api/v1.md`. |
| 2026-12-08 | devops | — | Won't Do | Nessun cambio pipeline né segreti nuovi. |
| 2026-12-08 | design | Ready for Dev | In Progress | Spec testi e flussi senza Figma. |
| 2026-12-08 | design | In Progress | Done | `docs/superpowers/specs/2026-12-08-comunita-design.md`; indice spec aggiornato. |
| 2026-12-08 | orchestratore | Backlog | Backlog | Design Done. Buchi chiusi: anteprima con nome comunità; avviso invito con Accetta diverso dal letto; badge include gli inviti pendenti; consumo invito al salvataggio del ruolo; switch sempre su `/bacheca`; seme `Ca Bortolani · Valsamoggia`, Luigi referente. Backend Ready for Dev. Frontend dopo `docs/api/v1.md`. |
| 2026-12-08 | backend | Ready for Dev | In Progress | Dominio comunità/appartenenze, schema API, contratto HTTP. |
| 2026-12-08 | backend | In Progress | In Review | `docs/api/v1.md` aggiornato. Domain 34/34 test; API 32/32 test (soglia branch coverage Vitest 90% non raggiunta: 80.1%). Mobile non toccato. |
| 2026-12-08 | orchestratore | In Review | In Progress | Test ko: `pnpm --filter @communia/api test` esce 1, branch 80.37% sotto soglia 90. Stesso task, niente ticket nuovo. |
| 2026-12-08 | backend | In Progress | In Review | Branch API da 80.37% a 94.89%, soglia 90 invariata. `pnpm --filter @communia/domain test`, `pnpm --filter @communia/api test` e `pnpm --filter @communia/api typecheck` escono 0. |
| 2026-12-08 | orchestratore | Backlog | Backlog | Backend In Review, contratto in `docs/api/v1.md`. Frontend Ready for Dev. Il dominio non si riassegna. |
| 2026-12-08 | orchestratore | Backlog | Ready for Dev | Frontend e backend In Review. QA Ready for Dev. |
| 2026-12-08 | frontend | Ready for Dev | In Progress | Store, client HTTP, scelta ruolo, switch menu, avvisi invito. |
| 2026-12-08 | frontend | In Progress | In Review | `pnpm --filter @communia/mobile test|lint|typecheck` escono 0. Rotte `/scelta-ruolo`, `/comunita-nuova`, `/invito-registrato`. |
| 2026-12-08 | qa | Ready for Dev | In Progress | Verifica spec comunità, test e comandi. |
| 2026-12-08 | qa | In Progress | In Progress | Test aggiunti (domain OK, mobile OK, e2e OK). API exit 1: manca `POST /v1/alerts/:id/read`. Esito `docs/superpowers/specs/2026-12-08-comunita-qa.md`. Backend da rimettere In Progress. |
| 2026-12-08 | orchestratore | In Review | In Progress | QA: manca `POST /v1/alerts/:id/read` (204, senza appartenenza). Stesso task backend. |
| 2026-12-08 | orchestratore | In Review | In Progress | QA: su `/scelta-ruolo` il primario non è disabilitato senza chip. Stesso task frontend. |
| 2026-12-08 | frontend | In Progress | In Review | Primario `/scelta-ruolo` disabilitato senza chip o durante il salvataggio. `pnpm --filter @communia/mobile test`, `lint` e `typecheck` escono 0. |
| 2026-12-08 | backend | In Progress | In Review | `POST /v1/alerts/:id/read` idempotente, 204, senza appartenenza né consumo invito. Domain test, API test e API typecheck escono 0. Branch API 94.91%, soglia 90 invariata. |
| 2026-12-08 | qa | In Progress | In Review | Secondo giro: domain, API (49/49, read 204), mobile, lint, typecheck, e2e tutti exit 0. Esito aggiornato. Rilascio ancora su `us-infra`. |
| 2026-12-08 | orchestratore | In Progress | In Review | Design Done. Frontend, backend e QA In Review. Nessuna colonna di rilascio: `us-infra` non è pronta. Figma ancora differito. |

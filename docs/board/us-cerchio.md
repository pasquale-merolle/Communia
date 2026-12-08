# US Cerchio

- id: `us-cerchio`
- stato: In Review
- blocked_by: —
- Figma: nessuno. La persona ha chiesto di non riallineare il file.
- Rotte: `/bacheca`, `/annuncio/[id]`, `/nuovo`, `/concludi`, `/scambio-concluso`, `/profilo`, `/avvisi`
- Spec: `docs/superpowers/specs/2026-12-08-cerchio-design.md`
- Rilascio: dipende da `us-infra`

## Descrizione

Si chiude il cerchio di un annuncio solo se l’altra persona conferma. Reputazione e ore si muovono dopo la conferma. La bacheca distingue gli annunci aperti da quelli chiusi.

## Criteri di accettazione

- Solo l’autore di un annuncio può proporre di chiuderlo, nominando l’altra persona.
- Uno scambio libero (senza annuncio) lo può proporre chiunque, verso un’altra persona della comunità.
- Chi propone non conferma il proprio. Reputazione e ore restano ferme finché l’altra persona conferma.
- Un annuncio si chiude solo quando lo scambio collegato è confermato.
- La bacheca conta e mostra gli aperti. I chiusi stanno in un elenco più quieto, con la riga di ciò che è successo.
- Il numero in Scambi conclusi conta solo i confermati.
- Chi non ha ancora feedback non mostra un punteggio basso: si dice che il primo cerchio non è chiuso.
- Le ore si muovono solo per la banca del tempo, come oggi. Un dono non crea un saldo.
- Nessuna palette nuova, nessun tab nuovo, niente Figma, niente soldi, niente iscrizione aperta.
- I dati già salvati senza i campi nuovi restano leggibili: annuncio aperto, scambio già confermato.

## Task

### design — Done

Descrizione: spec del cerchio, senza toccare il file Figma.

Criteri: testi italiani, stati aperti/chiusi e attesa/confermato, errori, cosa non cambia. Nessun frame.

Output: `docs/superpowers/specs/2026-12-08-cerchio-design.md`.

### frontend — In Review

Descrizione: schermate e store contro la spec, chiamando le regole del dominio.

Criteri: bacheca, annuncio, nuovo, concludi, scambi conclusi, profilo, avviso. In modalità API le mutazioni del cerchio passano dagli endpoint. Senza API restano sul dispositivo.

Output: `apps/mobile/app/`, `apps/mobile/src/ui/`, `apps/mobile/src/data/`.

### backend — In Review

Descrizione: regole pure nel dominio e persistenza della proposta e della conferma.

Criteri: `packages/domain` assegnato a questo task; `POST` proposta, conferma, ritiro; il board legge i campi nuovi; i vecchi scambi restano confermati. Stesse regole dello store.

Output: `packages/domain`, `apps/api/`, `supabase/`, `docs/api/v1.md`.

### qa — In Review

Descrizione: verifica del cerchio contro la spec.

Criteri: proposta, conferma, ritiro, annuncio che si chiude, bacheca vuota di aperti, ore solo sulla banca, dati vecchi. Esito in file. Non implementa.

Output: test e `docs/superpowers/specs/2026-12-08-cerchio-qa.md`.

### ❌ devops — Won't Do

Descrizione: nessuno cambio di pipeline. Lo schema lo scrive il backend nel repo.

Criteri: confermato.

Output: —.

## Log

| Data | Ruolo | Da | A | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-08 | orchestratore | — | Backlog | US aperta. Design pronto. Figma escluso dalla persona. Dominio assegnato al backend, dopo la spec. |
| 2026-12-08 | devops | Discovery | Won't Do | Nessun cambio pipeline |
| 2026-12-08 | design | In Progress | Done | Spec `2026-12-08-cerchio-design.md`. Figma non toccato. |
| 2026-12-08 | orchestratore | Backlog | Backlog | Backend in review dopo il fix sulle ore. Frontend Ready for Dev. Il dominio non si riassegna. |
| 2026-12-08 | design | Ready for Dev | Done | Spec `2026-12-08-cerchio-design.md` e indice specs |
| 2026-12-08 | backend | Ready for Dev | In Progress | Dominio scambi, DDL, POST proposta/conferma/ritiro |
| 2026-12-08 | backend | In Progress | In Review | Test domain e API verdi; `docs/api/v1.md` aggiornato |
| 2026-12-08 | orchestratore | In Review | In Progress | Ore non devono muoversi per chi non è nello scambio |
| 2026-12-08 | backend | In Progress | In Review | Fix ore su soli partecipanti; 404 «Questo scambio non c’è.»; test verdi |
| 2026-12-08 | frontend | Ready for Dev | In Review | Store dominio/API, schermate cerchio, test client verdi |
| 2026-12-08 | frontend | In Review | In Progress | Review ko: messaggio filtri con cerchi chiusi visibili |
| 2026-12-08 | frontend | In Progress | In Review | Fix vuoto filtri bacheca; typecheck e test verdi |
| 2026-12-08 | qa | Ready for Dev | In Review | Domain/API/mobile verdi; e2e `cerchio.spec.ts`; esito in `2026-12-08-cerchio-qa.md` |

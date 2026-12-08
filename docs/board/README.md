# Situazione di sviluppo

Generato dagli agenti. **Non modificare questo file a mano.** I task si aggiornano nei file `us-*.md`. Contratto: [`2026-12-06-work-tracking.md`](../superpowers/specs/2026-12-06-work-tracking.md).

Aggiornato: 8 dicembre 2026, comunità.

**✅** = Done. **❌** = Won't Do. Gli altri stati restano senza icona.

Le colonne Ready for Test → Released delle US di prodotto aspettano il QA remoto di `us-infra` (On Hold: account e secret). Il devops di infra è Ready for Test (Turborepo e hook git in repo; il live aspetta i secret).

---

## Fondazioni

### ✅ Libreria componenti — Done

File: [`us-libreria.md`](us-libreria.md)

Pezzi Figma `A · Atomi` … `D · Template` con lo stesso nome in `src/ui/`. Le schermate si compongono da istanze.

**Criteri di accettazione**

- Inventario atomic e master A–D nel file Figma
- Cartelle atoms / molecules / organisms / templates allineate
- `Type/*` atomi; Inter in UI; PT Serif solo wordmark
- Pagine su istanze, non copie staccate

**Task**

- ✅ **design** — Done — Master A–D e spec atomic. *Criteri:* spec `2026-12-05-atomic-design.md`; `Type/*` come atomi.
- ✅ **frontend** — Done — Pezzi NativeWind in `src/ui/`. *Criteri:* nomi = tabella atomic; niente atomi in `app/`.
- ❌ **backend** — Won't Do — Nessun HTTP per i pezzi UI.
- ✅ **qa** — Done — Lint, typecheck, esito QA. *Criteri:* scostamenti espliciti (foto profilo differita).
- ❌ **devops** — Won't Do — Nessun cambio pipeline.

### Infrastruttura — On Hold

File: [`us-infra.md`](us-infra.md)

Due deploy (EAS + Fly), secret fuori dal repo. Sblocca le colonne di rilascio delle altre US.

**Criteri di accettazione**

- Pipeline su `main` per mobile e API
- Secret solo in GitHub / EAS / Fly
- Ambiente test raggiungibile dopo secret e schema
- QA remoto del taglio eseguito almeno una volta

**Task**

- ❌ **design** — Won't Do — Nessun Figma.
- ❌ **frontend** — Won't Do — Nessuna schermata.
- **backend** — In Review — API e schema nel repo. *Criteri:* `apps/api/` e `supabase/schema.sql`; test locali del taglio.
- **qa** — On Hold — Prove locali ok; remoto attende account. *Criteri:* health API, client parla con API, file `*-qa.md`.
- **devops** — Ready for Test — Publish in repo; monorepo con Turborepo e hook git. *Criteri:* workflow e secret come prima; `pnpm test` / `pnpm build` via turbo; pre-commit blocca se i test falliscono; pre-push blocca se la build fallisce. Il live lo chiude il QA.

### ✅ Chrome — Done

File: [`us-chrome.md`](us-chrome.md)

Tab, sidebar, hero, disco menu, riga Scambi: una volta, non in ogni pagina.

**Criteri di accettazione**

- Quattro sezioni in tab/sidebar
- `lg` 1024: tab sotto, sidebar da 1024
- Disco e azioni foto come da spec navigazione
- Un marchio per schermata; `goldenrod` solo segni/pin/disco/badge

**Task**

- ✅ **design** — Done — Spec navigazione e telai chrome. *Criteri:* tab, sidebar, hero, disco, riga Scambi.
- ✅ **frontend** — Done — Chrome nei template. *Criteri:* pezzi atomic; breakpoint 1024.
- ❌ **backend** — Won't Do — Nessun endpoint solo per il telaio.
- ✅ **qa** — Done — Passata atomic sul chrome.
- ❌ **devops** — Won't Do — Nessun cambio pipeline.

---

## Pagine Figma

### Pagine · 01 Ingresso — Ready for Dev

`/`, `/onboarding` · [`us-01-ingresso.md`](us-01-ingresso.md)

Entrata su invito: porta, codice, onboarding. Nessuna iscrizione aperta né profilo di prova.

**Criteri di accettazione**

- Coppia mobile/desktop; porta senza codice e codice errato
- Niente bottone profilo di prova
- `GuestTemplate`; hero FullBleed

**Task**

- ✅ **design** — Done — Telai porta/onboarding e stati codice.
- **frontend** — In Review — `app/index.tsx`, `app/onboarding.tsx`. *Criteri:* `GuestTemplate`; frase del file; stati codice.
- **backend** — In Review — Sessione e inviti. *Criteri:* session, invites, POST session.
- **qa** — Ready for Dev — E2E porta; remoto dopo infra.
- ❌ **devops** — Won't Do — Nessun cambio pipeline proprio.

### Pagine · 02 Bacheca — Ready for Dev

`/bacheca`, `/annuncio/[id]`, `/nuovo` · [`us-02-bacheca.md`](us-02-bacheca.md)

Feed, dettaglio e nuovo avviso su `AppTemplate`.

**Criteri di accettazione**

- Coppia mobile/desktop; bacheca vuota
- `NoticeCard` con `Illu/Orto`; tab Bacheca

**Task**

- ✅ **design** — Done — Telai bacheca, dettaglio, nuovo, vuoto.
- **frontend** — In Review — Tre rotte, pezzi atomic. *Criteri:* `AppTemplate`; vuoto.
- **backend** — In Review — Board e notices. *Criteri:* `GET /v1/board`.
- **qa** — Ready for Dev — Principale, vuoto, rete; remoto dopo infra.
- ❌ **devops** — Won't Do — Nessun cambio pipeline proprio.

### Pagine · 03 Mappa — In Review

`/mappa` · [`us-03-mappa.md`](us-03-mappa.md)

Mappa OSM dei vicini (web, iOS, Android), pin con avatar e tipo di membro, percorso stradale, tab Mappa.

**Criteri di accettazione**

- Coppia mobile/desktop; carta a larghezza colonna (desktop `2011:2243`); overlay CTA; copy posizione; pin avatar e colori tipo; tooltip hover / pannello click; percorso OSM; GPS preciso. Fuori: filtro annunci, arrotondamento GPS, form tipi.

**Task**

- ✅ **design** — Done — Spec e telai (overlay, tooltip/pannello, tipi). *Criteri:* `2026-12-07-mappa-design.md`.
- **frontend** — In Review — OSM unica, overlay, pannello. *Criteri:* spec; pin avatar e tipo.
- **backend** — In Review — `memberKind` e `GET /v1/routes`. *Criteri:* contratto v1; ORS lato API.
- **qa** — In Review — Locale pass; tracciato OSM corretto al secondo giro. *Criteri:* remoto dopo infra.
- **devops** — Ready for Test — Secret OpenRouteService in `docs/deploy.md`. *Criteri:* chiave non nel client; live attende conferma.

### Pagine · 04 Calendario — Ready for Dev

`/calendario`, `/evento-nuovo` · [`us-04-calendario.md`](us-04-calendario.md)

Calendario della comunità e nuovo evento.

**Criteri di accettazione**

- Coppia mobile/desktop; tab Calendario su entrambe le rotte; form con Field/Button

**Task**

- ✅ **design** — Done — Telai calendario e nuovo evento.
- **frontend** — In Review — Due rotte, `AppTemplate`, tab Calendario.
- **backend** — In Review — `/v1/events`.
- **qa** — Ready for Dev — Elenco, form, vuoto; remoto dopo infra.
- ❌ **devops** — Won't Do — Nessun cambio pipeline proprio.

### Pagine · 05 Enciclopedia — Ready for Dev

`/enciclopedia`, `/enciclopedia/[id]` · [`us-05-enciclopedia.md`](us-05-enciclopedia.md)

Elenco voci e pagina voce.

**Criteri di accettazione**

- Coppia mobile/desktop; tab Enciclopedia; telaio del file, non una wiki generica

**Task**

- ✅ **design** — Done — Telai elenco e voce.
- **frontend** — In Review — `app/enciclopedia/`, `AppTemplate`.
- **backend** — In Review — `/v1/encyclopedia`.
- **qa** — Ready for Dev — Elenco, voce, vuoto; remoto dopo infra.
- ❌ **devops** — Won't Do — Nessun cambio pipeline proprio.

### Pagine · 06 Profilo — Ready for Dev

`/profilo`, `/invita` · [`us-06-profilo.md`](us-06-profilo.md)

Scheda della persona, foto, invito di un vicino.

**Criteri di accettazione**

- Telai con foto e senza; azioni Scegli / Cambia / Togli; stessa immagine su disco menu e profilo

**Task**

- ✅ **design** — Done — Telai profilo, foto, invita.
- **frontend** — In Review — Due rotte; foglio sistema per la foto. *Criteri:* testi azioni; iniziale se manca. Dominio foto ancora differito.
- **backend** — In Review — Persona, foto, inviti. *Criteri:* campo foto in dominio ancora da chiudere.
- **qa** — Ready for Dev — Foto non fail bloccante; remoto dopo infra.
- ❌ **devops** — Won't Do — Nessun cambio pipeline proprio.

### Pagine · 07 Avvisi — Ready for Dev

`/avvisi` · [`us-07-avvisi.md`](us-07-avvisi.md)

Elenco avvisi e badge `goldenrod` sul disco.

**Criteri di accettazione**

- Coppia mobile/desktop; vuoto; badge non letti

**Task**

- ✅ **design** — Done — Telai avvisi.
- **frontend** — In Review — `app/avvisi.tsx`; vuoto; badge.
- **backend** — In Review — `GET /v1/alerts`.
- **qa** — Ready for Dev — Elenco, vuoto, badge; remoto dopo infra.
- ❌ **devops** — Won't Do — Nessun cambio pipeline proprio.

### Pagine · 08 Messaggi — Ready for Dev

`/chat`, `/chat/[id]` · [`us-08-messaggi.md`](us-08-messaggi.md)

Lista e thread; su desktop affiancati.

**Criteri di accettazione**

- Coppia mobile/desktop; desktop lista | thread; vuoto; `ChatRow` con iniziale

**Task**

- ✅ **design** — Done — Telai lista e thread.
- **frontend** — In Review — `app/chat/`; due colonne su desktop.
- **backend** — In Review — `/v1/threads`.
- **qa** — Ready for Dev — Lista, thread, vuoto; remoto dopo infra.
- ❌ **devops** — Won't Do — Nessun cambio pipeline proprio.

### Pagine · 09 Scambi — Ready for Dev

`/scambio-concluso`, `/concludi` · [`us-09-scambi.md`](us-09-scambi.md)

Chiudere uno scambio e vedere quelli conclusi.

**Criteri di accettazione**

- Coppia mobile/desktop; vuoto se n = 0; riga chrome (US Chrome) punta qui

**Task**

- ✅ **design** — Done — Telai elenco e concludi.
- **frontend** — In Review — Due rotte; vuoto se n = 0.
- **backend** — In Review — `/v1/exchanges`.
- **qa** — Ready for Dev — Concludi, elenco, n = 0; remoto dopo infra.
- ❌ **devops** — Won't Do — Nessun cambio pipeline proprio.

### Pagine · 10 Introduzione — In Review

`/introduzione` · [`us-10-introduzione.md`](us-10-introduzione.md)

Quattro passi al primo ingresso, senza tab, menu né hero. `introSeen` in sessione.

**Criteri di accettazione**

- Quattro schermate e testi Figma (Casa, Dono, Ritrovo, Fiducia)
- Telaio proprio, non Guest né App
- Se manca il segno, prima meta interna = `/introduzione`

**Task**

- ✅ **design** — Done — Spec riallineata ai telai (Casa/Dono/Ritrovo/Fiducia). Canvas non toccato.
- **frontend** — In Review — `app/introduzione.tsx`; quattro passi; nessun chrome.
- **backend** — In Review — `introSeen` in sessione.
- **qa** — In Review — e2e 5/5; remoto dopo infra. *Criteri:* prima volta, già vista, rilettura; copy Figma.
- ❌ **devops** — Won't Do — Nessun cambio pipeline proprio.

---

## Miglioramento

### Cerchio — In Progress

`/bacheca`, `/annuncio/[id]`, `/nuovo`, `/concludi`, `/scambio-concluso`, `/profilo`, `/avvisi` · [`us-cerchio.md`](us-cerchio.md)

Si chiude il cerchio di un annuncio solo se l’altra persona conferma. Reputazione e ore si muovono dopo la conferma.

**Criteri di accettazione**

- Solo l’autore propone la chiusura dell’annuncio; uno scambio libero lo può proporre chiunque
- Chi propone non conferma il proprio; reputazione e ore ferme fino alla conferma
- Bacheca: aperti in evidenza, chiusi in elenco quieto; il numero degli scambi conta solo i confermati
- Nessun punteggio se non c’è ancora un feedback; ore solo sulla banca del tempo
- Nessun Figma, nessuna palette nuova, niente soldi

**Task**

- **design** — In Progress — Telai del cerchio. *Criteri:* testi della spec. Bloccato: quota MCP Starter esaurita, nessun nodo scritto.
- **frontend** — In Review — Schermate e store. *Criteri:* mutazioni API se c’è l’URL, altrimenti sul dispositivo. Vuoto filtri corretto.
- **backend** — In Review — Dominio e proposta/conferma. *Criteri:* `packages/domain` assegnato qui; vecchi scambi già confermati. Ore solo ai due partecipanti.
- **qa** — In Review — Verifica locale conforme; coverage dominio e mobile al 100%, API branch 91,13%. *Criteri:* e2e Marta/Davide; remoto dopo infra. Non Done: aspetta `us-infra`.
- ❌ **devops** — Won't Do — Nessun cambio pipeline. Lo schema sta nel repo, lato backend.

### Comunità — In Review

File: [`us-comunita.md`](us-comunita.md)

Communia passa da una comunità sola a più comunità: ruolo per appartenenza, invito legato alla comunità che lo emette, secondo invito dagli avvisi, switch in app.

**Criteri di accettazione**

- Comunità originale conservata; persona unica; appartenenza con ruolo, luogo, punto, reputazione e ore
- Ruoli `membro` e `referente`; solo il referente della comunità attiva crea; `memberKind` resta il tipo
- Invito solo per la comunità di provenienza; secondo invito in `/avvisi`; switch senza nuova sessione
- Niente tab nuova, niente palette nuova, niente Figma in questo giro

**Task**

- ✅ **design** — Done — Spec di flussi e testi, senza Figma. *Criteri:* `2026-12-08-comunita-design.md`; ruolo distinto da `memberKind`.
- **frontend** — In Review — Schermate, store e client. *Criteri:* test, lint e typecheck del mobile a 0. Primario `/scelta-ruolo` disabilitato senza chip.
- **backend** — In Review — Dominio, persistenza, contratto. *Criteri:* `POST /v1/alerts/:id/read` 204 senza appartenenza; branch API 94,91%.
- **qa** — In Review — Verifica conforme. *Criteri:* esito `2026-12-08-comunita-qa.md`. Non Done: aspetta `us-infra`.
- ❌ **devops** — Won't Do — Nessun cambio pipeline. Lo schema sta nel repo, lato backend.

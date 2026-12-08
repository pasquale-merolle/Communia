# US Pagine · 03 Mappa

- id: `us-03`
- stato: In Review
- blocked_by: `us-libreria` (chiusa)
- Figma: [Pagine · 03](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-?node-id=2014-1970) `2014:1970`
- Spec: [`2026-12-07-mappa-design.md`](../superpowers/specs/2026-12-07-mappa-design.md)
- Rotte: `/mappa`
- Rilascio: dipende da `us-infra`

## Descrizione

Mappa OSM dei vicini (web, iOS, Android), pin con avatar e colore del tipo di membro, percorso stradale in-app, tab Mappa accesa.

## Criteri di accettazione

- Coppia mobile/desktop. Desktop: carta OSM 952×656 nella colonna Main (`2011:2243`), padding 40px, niente `max-w-[720px]`. Mobile: stessa logica (carta a larghezza colonna sotto il lead); il telaio `3:829` va riallineato.
- Overlay in basso a destra sulla carta: GPS, metti/sposta posizione, togli posizione, calcola percorso. Niente `Button` sotto la mappa.
- Copy «posizione» in tutta l’app (non i campi `lat`/`lng`). GPS preciso.
- Pin: avatar; anello del tipo; `goldenrod` per chi è in sessione. Legenda tipi.
- Tipi visibili: `persona`, `associazione`, `impresa`, `gruppo`. Form/dettaglio tipo: fuori da questo taglio.
- Hover desktop: tooltip (info base + Calcola percorso). Click: pannello da sinistra (desktop) / dal basso (mobile) con annunci e scrivi.
- Percorso stradale OSM in-app (piedi/auto), due persone o due punti.
- Fit bounds, cluster, elenco solo chi è senza posizione.
- Fuori: filtro «solo annunci aperti»; arrotondamento GPS; pin eventi calendario.

## Task

### ✅ design — Done

Descrizione: spec e telai mappa (overlay, tooltip/pannello, tipi, copy posizione). Desktop già aggiornato in larghezza; mobile e overlay da fare.

Criteri: coppia 390×844 / 1280×800; misure `2011:2243`; dock overlay; hover vs pannello; legenda tipi; testi italiani.

Output: telai Figma + spec in `docs/superpowers/specs/`.

### frontend — In Review

Descrizione: OSM unica (react-leaflet / DOM nativo), overlay, pannello, copy.

Criteri: spec approvata; pin avatar e tipo; tab Mappa.

Output: `app/mappa.tsx`, `CommunityMap`.

### backend — In Review

Descrizione: `memberKind` su persona; `GET /v1/routes`.

Criteri: contratto `docs/api/v1.md`; PATCH me per posizione resta.

Output: endpoint routes; campo tipo in people.

### qa — In Review

Descrizione: mappa, pin, percorso, tipi, errore rete; poi remoto.

Criteri: principale, assenza posizione, hover/pannello; remoto dopo infra.

Output: test remoto no.

### devops — Ready for Test

Descrizione: secret OpenRouteService su Fly / GitHub e nota in `docs/deploy.md`.

Criteri: chiave non nel client; istruzioni secret.

Output: deploy.md + secret (dopo spec).

## Log

| Data | Ruolo | Da | A | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-03 | design | In Progress | Done | Telai nel file |
| 2026-12-05 | frontend | In Progress | In Review | Rotta nel client |
| 2026-12-05 | backend | In Progress | In Review | Contratto backend |
| 2026-12-06 | qa | Backlog | Ready for Dev | FE/BE in In Review |
| 2026-12-05 | devops | Discovery | Won't Do | Nessun cambio pipeline proprio |
| 2026-12-07 | orchestratore | design Done | Ready for Dev | Incremento mappa: overlay, OSM nativa, tipi, percorso. FE/BE/QA in Backlog fino a spec. Devops Ready for Dev (ORS). |
| 2026-12-07 | orchestratore | frontend In Review | Backlog | Attende spec design. |
| 2026-12-07 | orchestratore | backend In Review | Backlog | Attende spec + contratto routes/kind. |
| 2026-12-07 | orchestratore | qa Ready for Dev | Backlog | Attende FE/BE In Review. |
| 2026-12-07 | orchestratore | devops Won't Do | Ready for Dev | Secret OpenRouteService. |
| 2026-12-07 | design | Ready for Dev | In Progress | Incremento overlay, mobile, tipi, copy posizione. |
| 2026-12-07 | design | In Progress | In Review | Spec `2026-12-07-mappa-design.md`; telai overlay, pin, tooltip, pannello, percorso. Quota MCP dopo mobile default. |
| 2026-12-07 | orchestratore | design In Review | Done | Persona ha chiesto implementazione. Dominio `memberKind` e `calcolaPercorso` in `packages/domain`. FE/BE Ready for Dev. |
| 2026-12-07 | frontend | Ready for Dev | In Review | OSM react-leaflet (`use dom` su native), dock/pin/legenda/pannello, GET `/v1/routes`, copy posizione. |
| 2026-12-07 | backend | Ready for Dev | In Progress | `member_kind`, GET `/v1/routes` (ORS). |
| 2026-12-07 | backend | In Progress | In Review | GET `/v1/routes` autenticato, ORS mock nei test, `memberKind` in lettura. |
| 2026-12-07 | devops | Ready for Dev | Ready for Test | Istruzioni `OPENROUTESERVICE_API_KEY` in `docs/deploy.md` e `.env.example`. Solo Fly (communia-api) e `.env` locale; non GitHub Actions (i test non chiamano ORS). Nessun `fly secrets set` né account ORS: attende conferma persona. |
| 2026-12-07 | orchestratore | qa Backlog | Ready for Dev | FE e BE In Review. |
| 2026-12-07 | orchestratore | frontend In Review | In Progress | QA: geometry API `[lat,lng]` riscambiata in `CommunityMap`. Stesso task. |
| 2026-12-07 | frontend | In Progress | In Review | Geometry `/v1/routes` usata come `[lat,lng]` per Leaflet, senza swap. |
| 2026-12-07 | qa | Ready for Dev | In Progress | Verifica spec mappa. |
| 2026-12-07 | qa | In Progress | In Review | Fail: FE scambia geometria `/v1/routes` (`[lat,lng]`). Overlay, copy, pin, hover, API e seme ok. test remoto no. Esito `2026-12-07-mappa-qa.md`. Frontend torna In Progress. |
| 2026-12-07 | qa | In Review | In Review | Secondo giro: tracciato OSM pass (`lineFromGeometry` senza swap). Mobile lint/typecheck/test pass. test remoto no. Esito aggiornato. |

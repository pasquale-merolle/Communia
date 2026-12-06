# US Pagine · 01 Ingresso

- id: `us-01`
- stato: Ready for Dev
- blocked_by: `us-libreria` (chiusa)
- Figma: [Pagine · 01](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-?node-id=2014-1964) `2014:1964`
- Rotte: `/`, `/onboarding`
- Rilascio: dipende da `us-infra`

## Descrizione

Entrata su invito: porta, codice, onboarding. Nessuna iscrizione aperta né profilo di prova.

## Criteri di accettazione

- Coppia mobile 390×844 e desktop 1280×800 sui telai Porta e Onboarding.
- Porta senza codice e porta codice errato sullo stesso telaio.
- Testo del file: niente bottone «Apri il profilo di prova».
- `GuestTemplate`; hero FullBleed.

## Task

### design — Done

Descrizione: telai porta/onboarding e stati errore/vuoto codice nel file Figma.

Criteri: spec visiva; stati extra disegnati, non US nuove.

Output: telai e spec visiva.

### frontend — In Review

Descrizione: rotte `/` e `/onboarding` nel client Expo.

Criteri: `GuestTemplate`; frase del file sul profilo di prova; stati codice assente/errato.

Output: `app/index.tsx`, `app/onboarding.tsx`.

### backend — In Review

Descrizione: sessione e consumo invito.

Criteri: `GET /v1/session`, `GET /v1/invites/:code`, `POST /v1/session`; taglio locale coperto.

Output: API inviti/sessione.

### qa — Ready for Dev

Descrizione: percorso ingresso in locale e poi sul remoto.

Criteri: E2E porta; test remoto quando `us-infra` lo consente.

Output: `e2e/ingresso.spec.ts`; remoto no.

### ❌ devops — Won't Do

Descrizione: nessun cambio pipeline proprio.

Criteri: confermato.

Output: —.

## Log

| Data | Ruolo | Da | A | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-03 | design | In Progress | Done | Sistema visivo |
| 2026-12-05 | frontend | In Progress | In Review | Rotte nel client |
| 2026-12-05 | backend | In Progress | In Review | Taglio pubblicabile |
| 2026-12-05 | qa | Backlog | Ready for Dev | Slice locale pass; remoto no |
| 2026-12-05 | devops | Discovery | Won't Do | Nessun cambio pipeline proprio |
| 2026-12-06 | orchestratore | — | — | Board: QA Ready for Dev |

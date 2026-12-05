# ADR-0002: Inviti emessi dal server, una tantum

## Status

Accepted

## Date

2026-12-04

## Context

L’app è solo su invito, senza profilo di prova. Pasquale minta i primi codici; chi è già dentro invita un vicino. Oggi ogni persona nello store ha un `inviteCode` permanente (slug nome-luogo), visibile a chi ha la bacheca locale.

## Options Considered

### Codice eterno per persona (come lo store)

- Pros: un solo campo, facile da mostrare in Profilo.
- Cons: inoltrato resta valido per sempre; sul server equivalrebbe a una porta aperta.

### Inviti emessi, una tantum (scelta)

- Pros: il codice è personale e si consuma all’ingresso; il bootstrap dell’operatore è lo stesso oggetto.
- Cons: tabella `invites` in più; chi invita ne crea uno quando serve, non «il mio codice fisso».

### Solo bootstrap, niente invito tra membri

- Cons: ogni vicino passerebbe da Pasquale. Contraddice il prodotto.

## Decision

L’API emette inviti (`POST /v1/invites` da sessione; `POST /v1/invites/bootstrap` con segreto operatore). Un codice vale per **una** persona e resta valido finché non è usato: niente scadenza stretta e niente tetto di inviti aperti. L’API restituisce il testo italiano da mandare a mano; non è un provider di identità.

## Consequences

- Nello split: tabella `invites` senza `expires_at`, non si riusa `people.invite_code` come ingresso.
- Nel prototipo non c’è più `enterTrial`. L’ingresso locale è il codice fittizio `marta-ca-bortolani`, che passa da `join` come un invito e crea una persona nuova. Non si entra come Marta. Le persone del seme restano contenuto della comunità. `example` non è una via d’ingresso e non è esposto in v1.
- `COMMUNIA_BOOTSTRAP_SECRET` e `COMMUNIA_WEB_ORIGIN` sono segreti/config dell’API, non del client.

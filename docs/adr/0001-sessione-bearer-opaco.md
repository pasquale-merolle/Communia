# ADR-0001: Sessione con token Bearer opaco

## Status

Accepted

## Date

2026-12-03

## Context

A regime il client Expo parla solo con l’API Hono su Fly.io (origine diversa da EAS / Expo Go). L’ingresso resta un codice invito, senza auth provider. Serve un modo di ricordare chi è entrato.

Due opzioni ragionevoli: cookie `httpOnly` oppure token opaco in `Authorization: Bearer`.

## Options Considered

### Cookie httpOnly

- Pros: il browser non espone il segreto a JavaScript; adatto a un sito same-origin.
- Cons: client e API sono due deploy (origini diverse): servono CORS con credenziali, `SameSite=None; Secure`, e un jar di cookie affidabile su React Native. Complicato da sbagliare al primo split.

### Bearer opaco (scelta)

- Pros: stesso contratto su nativo e web; niente dipendenza dal cookie jar; il server guarda solo l’hash; non è un JWT con claim falsificabili in chiaro.
- Cons: il token è visibile al JS del web (XSS); su nativo va messo in un magazzino sicuro, non nello storage del prototipo.

### JWT firmato senza stato

- Pros: niente tabella sessioni.
- Cons: revoca all’uscita più difficile; l’invito non ha bisogno di un IdP. Scartato.

## Decision

Si usa un **token opaco Bearer**, persistito lato API come hash in una tabella `sessions`, come in `docs/api/v1.md`. Scadenza 30 giorni con rinnovo a ogni uso. Cookie httpOnly si potrà aggiungere dopo, se il web e l’API condividono un dominio.

Non c’è sessione di prova.

## Consequences

- Il client HTTP (quando esisterà) manda `Authorization` e tiene il token fuori dai log.
- Serve `sessions` nello split, non in questo passo.
- CORS dell’API può restare semplice (niente `Access-Control-Allow-Credentials` obbligatorio).

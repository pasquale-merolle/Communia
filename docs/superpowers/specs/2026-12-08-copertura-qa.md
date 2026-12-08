# Copertura test oltre il 90%

Data: 8 dicembre 2026  
Stato: esito QA. Nessuna US di prodotto: il compito è alzare la copertura dei test già esistenti.

## Casi aggiunti

- Dominio: tipo di membro, patch di luogo/testo/coordinate, ore plurali e decimali, punteggio intero, ore e date italiane non valide, punto con un solo lato o non finito.
- API: limite di richieste, JSON rotto, segreto di bootstrap assente, seconda semina, invito con chi invita e con id assente, ingresso incompleto o con punto invalido, bearer falso, persona cancellata, profilo con un solo lato del punto, bacheca con fili e messaggi, geometrie ORS inutilizzabili, un solo profilo, timeout.
- Client: errore JSON, senza token, senza URL dell’API, senza `localStorage`, URL con slash finale, bacheca locale che non è una bacheca.

Non è stato modificato codice di prodotto. La riga 221 di `apps/api/src/app.ts` resta scoperta: il middleware arriva dopo le rotte degli inviti, quindi quel `return next()` non è raggiungibile.

## Comandi

```bash
pnpm test
```

## Esito

Soglia portata a 90% su righe, statements, branch e funzioni. Ultima esecuzione prima della soglia:

| Pacchetto | Statements | Branch | Funzioni | Righe |
| --- | --- | --- | --- | --- |
| `@communia/domain` | 100% (143/143) | 100% (96/96) | 100% (28/28) | 100% (115/115) |
| `@communia/api` | 97,9% (234/239) | 93,33% (154/165) | 100% (49/49) | 99,52% (211/212) |
| `@communia/mobile` | 100% (76/76) | 100% (42/42) | 100% (17/17) | 100% (65/65) |

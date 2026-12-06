# US Pagine · 06 Profilo

- id: `us-06`
- stato: Ready for Dev
- blocked_by: `us-libreria` (chiusa)
- Figma: [Pagine · 06](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-?node-id=2014-1979) `2014:1979`
- Rotte: `/profilo`, `/invita`
- Rilascio: dipende da `us-infra`

## Descrizione

Scheda della persona, foto, invito di un vicino.

## Criteri di accettazione

- Coppia mobile/desktop; telai con foto e senza foto.
- Azioni `Scegli una foto`, `Cambia foto`, `Togli la foto`; iniziale se manca.
- Disco menu e disco profilo con la stessa immagine quando c’è la foto.
- Rotta `/invita` sul telaio profilo.

## Task

### design — Done

Descrizione: telai profilo, foto, invita nel file.

Criteri: `Profilo con foto` `2030:2013` / `2030:2036`; Face=Iniziale sui telai senza foto.

Output: telai Figma; spec navigazione per le azioni foto.

### frontend — In Review

Descrizione: rotte profilo e invita; foglio di sistema per la foto.

Criteri: testi delle azioni; iniziale se manca. Campo dominio foto ancora differito.

Output: `app/profilo.tsx`, `app/invita.tsx`.

### backend — In Review

Descrizione: persona, foto, inviti emessi.

Criteri: contratto profilo; foto in dominio ancora da chiudere (QA atomic).

Output: API persona/inviti.

### qa — Ready for Dev

Descrizione: profilo, invita, foto; poi remoto.

Criteri: foto non è fail che blocca il resto; remoto dopo infra.

Output: note in QA atomic; test remoto no.

### ❌ devops — Won't Do

Descrizione: nessun cambio pipeline proprio.

Criteri: confermato.

Output: —.

## Log

| Data | Ruolo | Da | A | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-04 | design | In Progress | Done | Navigazione e foto |
| 2026-12-05 | frontend | In Progress | In Review | Rotte; foto differita |
| 2026-12-05 | backend | In Progress | In Review | Taglio profilo |
| 2026-12-05 | qa | Backlog | Ready for Dev | Slice locale; foto non fail bloccante |
| 2026-12-05 | devops | Discovery | Won't Do | Nessun cambio pipeline proprio |

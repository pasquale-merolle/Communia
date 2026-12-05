# Contratto dati delle schermate

Data: 5 dicembre 2026  
Stato: decisioni approvate, attuate nello store, nel dominio e nello schema. Gli endpoint restano `docs/api/v1.md`. Questo file non ne aggiunge di suoi.

Il file Figma dice che cosa si vede. Qui si dice quali dati ogni schermata legge e scrive, e se v1 lo copre già. Il prototipo non ha un server nostro (`ARCHITECTURE.md`).

Dentro l’app il disco legge `photo` della persona in sessione, lo stesso campo del profilo. Se la stringa è vuota, mostra l’iniziale del nome. Il badge conta gli avvisi propri non letti (`GET /v1/alerts`, anche in `GET /v1/board`). I messaggi non hanno badge. Porta, onboarding e introduzione non hanno disco.

## Schermate

- **Porta.** Legge se c’è sessione (`GET /v1/session`), `introSeen` compreso. Il codice non si controlla qui: va a `/onboarding?codice=`. Non scrive. La rotta `/introduzione` non si apre da questo strato: la schermata non c’è ancora. Coperto.
- **Onboarding.** Legge `GET /v1/invites/:code` (`valid`, `inviterName`). L’anteprima non porta il luogo di chi invita: il testo visivo che lo cita non ha un campo, e non si allarga l’anteprima in questo compito. Scrive `POST /v1/session` (nome, paese, due righe, punto opzionale) e consuma l’invito. La persona nuova nasce con `photo` vuota e `introSeen` false. Coperto.
- **Bacheca.** Legge annunci e persone pubbliche (`GET /v1/board`, oppure `GET /v1/notices` e `GET /v1/people`) e il numero degli scambi per la riga in cima (`GET /v1/exchanges`). Cerca e filtri stanno sul client. Non scrive. Coperto.
- **Mappa.** Legge le persone con il punto (`GET /v1/people`: nome, luogo, `lat`, `lng`). Scrive il proprio punto con `PATCH /v1/people/me`. Coperto.
- **Calendario.** Legge gli eventi (`GET /v1/events`). Li scrive il form del nuovo evento (`POST /v1/events`), che crea un avviso per gli altri. Coperto.
- **Enciclopedia.** Legge le voci del diario (`encyclopedia` sulla bacheca persistita; `GET /v1/encyclopedia` e `GET /v1/encyclopedia/:id`). Il seme in `src/domain/seed.ts` è il contenuto iniziale: viene copiato nello stato persistito e, se c’è Supabase, nella tabella. Non scrive. Hero e illustrazioni non sono dati. Coperto.
- **Profilo.** Legge la propria persona (`GET /v1/session`: nome, luogo, racconto, reputazione, ore, punto, `photo`, `introSeen`) e gli scambi in cui compare (`GET /v1/exchanges`, filtro sul client). Scrive luogo, racconto, punto e foto (`PATCH /v1/people/me`) ed esce (`DELETE /v1/session`). La foto è una stringa, vuota se manca: nel prototipo un URL o un data URL. La stringa vuota la toglie. Reputazione e ore non si scrivono da qui. «Rivedi l’introduzione» non rimette `introSeen` a false. L’invito sta su `/invita` (`POST /v1/invites`, `GET /v1/invites`), non sulla persona. Coperto.
- **Avvisi.** Legge i propri (`GET /v1/alerts`). Segna letto (`POST /v1/alerts/:id/read`). Nascono da messaggio, evento o scambio, non da un invio su questa schermata. Coperto.
- **Messaggi.** Legge i thread propri e i messaggi (`GET /v1/threads`, `GET /v1/threads/:id/messages`) e il nome dell’altra persona per l’iniziale. Scrive il testo (`POST /v1/threads/:id/messages`) e il letto della chat (`POST /v1/threads/:id/read`). Un messaggio non è uno scambio. Coperto.
- **Scambi conclusi.** Legge l’elenco della comunità (`GET /v1/exchanges`) e ne mostra il numero. Non scrive. La scrittura è `POST /v1/exchanges` da «segna concluso»: ore e reputazione le ricalcola solo il server. Coperto.
- **Introduzione.** Testi e illustrazioni non sono dati. Il segno è `introSeen`, solo sulla sessione. `Avanti` non lo scrive. Quando la schermata ci sarà, `Salta` e `Entra in comunità` lo mettono a true con `PATCH /v1/people/me`. In rilettura non si cancella. Questo passo non aggiunge la rotta.

## Decisioni

### Ingresso

L’ingresso è solo l’invito (`POST /v1/session` con un codice, `docs/adr/0002-inviti-emessi.md`). `enterTrial` e `enterAs` non sono nello store. Non si entra come Marta. Le persone del seme restano contenuto della comunità (annunci, scambi): non sono un ingresso. `example` non è una via d’ingresso e non sta in v1.

Per provare nel prototipo, senza server, resta un codice fittizio del seme: `marta-ca-bortolani`. Si scrive sulla porta, poi l’onboarding chiama `join`, che crea una persona nuova come con un invito. Non è un profilo di prova sul server.

### Introduzione

`introSeen` è un booleano sulla persona, visibile solo nella sessione (`PersonaSessione`). Non entra in `PersonaPubblica`. Non è una regola di comunità: non tocca inviti, scambi, ore o reputazione.

Colonna `people.intro_seen`. Nel prototipo le persone del seme ce l’hanno già true. Una persona appena entrata con l’invito nasce false. Lo store la mette a true con `markIntroSeen`. Non c’è un’operazione che la rimette a false. «Rivedi l’introduzione» non cancella il segno. `introSeen` non si scrive insieme alla foto.

### Foto profilo

Campo `photo` sulla persona: stringa, vuota se manca. Nel prototipo è un URL o un data URL. Colonna testo `people.photo`. Nessun bucket nuovo.

Sta in `PersonaPubblica` e in `PersonaSessione`, così profilo e disco del menu leggono lo stesso volto. Scrittura: `PATCH /v1/people/me`. La stringa vuota toglie la foto. Reputazione e ore non si scrivono da qui. Nello store: `setMyPhoto` e `clearMyPhoto` sulla persona in sessione.

### Enciclopedia

Conoscenza condivisa, salvata a database. Tabella `encyclopedia` (`id`, `month`, `title`, `paragraphs`). Il seme in `src/domain/seed.ts` resta il contenuto iniziale: viene copiato in `Board` / `Persisted` e, se c’è Supabase, nella tabella. Le schermate leggono lo store. `GET /v1/encyclopedia` (elenco e voce). Nessuna scrittura in v1: non c’è un POST.

### Già coperto da v1

Sessione e invito (`/v1/session`, `/v1/invites/:code`), bacheca (`/v1/board`, `/v1/notices`, `/v1/people`), mappa (`PATCH /v1/people/me`), calendario (`/v1/events`), enciclopedia (`/v1/encyclopedia`), profilo (persona, foto, ore, reputazione, `introSeen` in sessione, scambi filtrati sul client), avvisi (`/v1/alerts`), messaggi (`/v1/threads`), scambi conclusi (`/v1/exchanges`).

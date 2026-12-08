# Communia: più comunità (persona unica, appartenenza e switch)

Data: 8 dicembre 2026  
Stato: **da implementare** (solo testo; Figma differito dalla persona).  
Non sostituisce il sistema visivo, la navigazione né l’atomic. Pezzi: [`2026-12-05-atomic-design.md`](2026-12-05-atomic-design.md). Menu e chrome: [`2026-12-04-navigazione-menu-design.md`](2026-12-04-navigazione-menu-design.md). Indice: [`README.md`](README.md). Board: [`docs/board/us-comunita.md`](../../board/us-comunita.md).

Il backend aggiorna [`docs/api/v1.md`](../../api/v1.md); qui si descrive ciò che si vede, si legge e si scrive, in linguaggio di prodotto.

## Intent

Communia passa da **una** comunità implicita a **più** comunità con confini netti. La **persona** ha un’identità unica (nome, foto, racconto, `introSeen`). Ogni **appartenenza** ha ruolo, luogo, punto, reputazione, ore e data di ingresso. L’**invito** vale solo per la comunità che lo emette. Si **cambia comunità attiva** senza uscire dalla sessione. Tutto ciò che è della comunità (bacheca, mappa, calendario, enciclopedia, messaggi, scambi, avvisi operativi, inviti emessi) riguarda **solo la comunità attiva**.

## Non-goals

- Abbandonare una comunità, cancellarla o cancellare l’appartenenza.
- Ruoli oltre `membro` e `referente`.
- Form o schermata per scegliere `memberKind` (`persona`, `associazione`, `impresa`, `gruppo`): resta visibile dove è già (mappa), non è il ruolo.
- Iscrizione aperta, quinta tab, palette nuova, kit nuovi, telai Figma in questo giro.
- Ripetere l’introduzione (`/introduzione`) a ogni nuova comunità.
- Rifiuto dell’invito: l’avviso resta finché non si accetta.
- Inventare path HTTP: il contratto lo scrive il backend dopo questa spec.

## Modello (ciò che le schermate leggono)

| Concetto | Ambito | Campi visibili in UI |
| --- | --- | --- |
| **Persona** | Unica per account / sessione | `name`, `photo`, `about`, `introSeen` |
| **Appartenenza** | Una per coppia persona–comunità | `role` (`membro` \| `referente`), `place`, `lat`/`lng`, `reputation`, `hoursGiven`/`hoursReceived`, `joined`, `feedbackCount` |
| **Comunità** | Entità nominata | `name` (obbligatorio, non vuoto) |
| **Comunità attiva** | Contesto di sessione | Determina tutti i contenuti «di comunità» e l’invito che si può emettere |
| **Invito** | Legato alla comunità attiva di chi invita | Codice / link; anteprima con nome comunità destinazione |

`memberKind` resta sul membro per la mappa; **non** si confonde con `role` e **non** si chiede in questo taglio.

---

## Comunità originale (dato iniziale, non schermata)

I dati del seme migiano in **una** comunità originale. Il nome visibile è già in app, sul marchio di ingresso:

- **Nome comunità:** `Ca Bortolani · Valsamoggia` (stessa stringa di `Brand`, pin + luogo sulla porta).

**Ruoli iniziali** (solo dato di migrazione / seed, nessuna UI dedicata):

| Persona nel seme | Ruolo |
| --- | --- |
| **Luigi Neri** | `referente` |
| Tutte le altre persone del seme | `membro` |

Almeno un referente garantisce che il flusso **Nuova comunità** sia raggiungibile dopo il deploy.

Communia resta il nome del **prodotto** (wordmark). Il nome della comunità non sostituisce «Communia» nel logo.

---

## Chrome: dove si legge la comunità attiva

In **ogni** schermata con `AppTemplate` la comunità attiva è **sempre nominata**, così non si confonde il contesto.

| Superficie | Dove | Copy |
| --- | --- | --- |
| **Mobile** — overlay hero (`Hero/Mobile` Expanded e Collapsed) | Sotto il titolo di sezione (`Bacheca`, `Mappa`, …), una riga `Type/Meta` in `bark` | `{nomeComunitàAttiva}` |
| **Desktop** — sidebar | Sotto `Logo/Esteso`, stesso schema della porta: `Pin` + `Type/Meta` `bark` | `{nomeComunitàAttiva}` |
| **Accessibilità** | Etichetta aggiuntiva sul landmark hero o sidebar | `Comunità attiva: {nomeComunitàAttiva}` |

Il titolo hero resta il nome della **sezione** (es. `Bacheca`), non il nome della comunità. Il logo resta **Communia** una volta per vista.

---

## Menu della persona: switch e nuova comunità

Si estende `userMenuButton` (`Stato=Aperta`) **senza** nuove tab. Larghezza pannello resta 232 px; nomi lunghi ellissi con `…` a destra, testo completo in accessibilità.

**Ordine nel pannello** (dall’alto):

1. Voci esistenti: `Profilo` · `Avvisi` · `Messaggi` (invariato).
2. Separatore hairline `mist`, margine verticale 8 px.
3. Etichetta sezione `Type/Meta` `bark`: `Le tue comunità`
4. Per **ogni** appartenenza, riga tappabile:
   - Testo: `{nomeComunità}`
   - Se attiva: fondo `leafWash`, testo `leafInk` semi-bold, meta `bark`: `Attiva`
   - Se non attiva: testo `leafText`, nessuna meta
   - Accessibilità: `{nomeComunità}{, attiva se è il caso}`
5. Solo se nella comunità **attiva** il ruolo della persona è `referente`: riga `Nuova comunità` (`leafText`, icona opzionale non richiesta). **I membri non vedono questa riga.**

**Tap su un’altra comunità:** cambia la comunità attiva senza logout; il menu si chiude; navigazione a `/bacheca` con contenuti della comunità scelta.

**Tap su `Nuova comunità`:** apre `/comunita-nuova` (vedi sotto). Il menu si chiude.

Badge avvisi sul disco: conta solo avvisi **non letti** visibili in lista `/avvisi` per la persona (inclusi gli inviti pendenti ad altre comunità — vedi Avvisi).

---

## Rotte

| Rotta | Template | Nuova? | Note |
| --- | --- | --- | --- |
| `/` | `GuestTemplate` | no | Comportamento sessione / secondo codice aggiornato |
| `/onboarding` | `GuestTemplate` | no | Primo ingresso + gestione link con sessione aperta |
| `/scelta-ruolo` | `GuestTemplate` | **sì** | Dopo onboarding (primo ingresso) o dopo accettazione invito da avvisi |
| `/comunita-nuova` | `AppTemplate` | **sì** | Solo referente della comunità attiva |
| `/introduzione` | telaio introduzione | no | Una sola volta per persona |
| Tutte le altre in-app | `AppTemplate` | no | Contenuti filtrati per comunità attiva |

Query utili (nome parametro a discrezione del backend, comportamento UI fisso):

- `/onboarding?codice={codice}`
- `/scelta-ruolo?comunita={id}` — dopo accettazione secondo invito (senza ripetere nome/foto/racconto)

---

## Flussi

### 1. Primo ingresso (senza sessione)

1. **`/`** — codice valido → `/onboarding?codice=…`
2. **`/onboarding`** — form identità persona + punto opzionale; anteprima invito con **nome comunità** destinazione.
3. Primario `Continua` (sostituisce il senso di «entrare» prima della scelta ruolo) → **`/scelta-ruolo`** (stesso `GuestTemplate`, niente chrome).
4. **`/scelta-ruolo`** — scelta `membro` o `referente` per **quella** appartenenza.
5. Se `introSeen === false` → **`/introduzione`** → `/bacheca`.
6. Se `introSeen === true` → `/bacheca` diretto.

Letture: anteprima invito (validità, nome invitante, **nome comunità**).  
Scritture: creazione persona + appartenenza (ruolo, luogo, punto, …), consumo invito, sessione con comunità attiva = comunità dell’invito.

### 2. Scelta ruolo (primo ingresso)

Schermata **`/scelta-ruolo`** — `GuestTemplate`, hero SAV_07, pannello `paper`, `Logo/Esteso`, niente tab né disco.

| Elemento | Copy |
| --- | --- |
| Titolo | `Come entri in {nomeComunità}?` |
| Corpo | `Scegli come vuoi comparire in questa comunità. Puoi essere referente in un posto e membro in un altro.` |
| Scelta | `ChoiceGroup` con due `Chip`: `Membro` · `Referente` (una sola selezionata) |
| Primario | `Entra in {nomeComunità}` — disabilitato finché nessun chip è selezionato |
| Secondario | `Indietro` → torna a `/onboarding` con codice preservato |

**Stati**

| Stato | Vista |
| --- | --- |
| Nessuna scelta | Primario disabilitato |
| Scelta fatta | Primario attivo |
| Errore salvataggio | `note` su `paper`: `Non siamo riusciti a salvare. Riprova.` |

Non si assegna un ruolo in silenzio: senza chip selezionato non si procede.

### 3. Creazione comunità (solo referente)

Raggiungibile **solo** dal menu → `Nuova comunità` se ruolo `referente` nella comunità attiva.

**`/comunita-nuova`** — `AppTemplate`, chrome con nome comunità **corrente** fino al salvataggio.

| Elemento | Copy |
| --- | --- |
| Titolo (contenuto, non hero) | `Nuova comunità` |
| Corpo | `La comunità nasce vuota: bacheca, calendario, enciclopedia e messaggi aspettano i primi passi. Sei referente, senza invitare te stesso.` |
| Campo | Label `Nome della comunità` · placeholder `Es. Ca Bortolani · Valsamoggia` |
| Primario | `Crea la comunità` |
| Ghost | `Annulla` → ultima schermata (`router.back`) |

**Stati**

| Stato | Vista |
| --- | --- |
| Nome vuoto al submit | `note` sul campo: `Scrivi un nome per la comunità.` |
| Salvataggio | Primario in attesa; label bottone `Creo la comunità…` |
| Successo | Comunità attiva diventa la nuova; navigazione `/bacheca` con stati vuoti già previsti (mappa con solo sé, ecc.) |
| Errore rete | `note`: `Non riesco a raggiungere la comunità. Riprova.` |
| Accesso negato (membro) | Redirect `/bacheca` senza messaggio permanente (la voce menu non esiste) |

Scritture: creazione comunità con nome; appartenenza referente per la persona corrente (senza auto-invito).

### 4. Invito (comunità attiva)

Chiunque sia dentro la comunità attiva può invitare (referente o membro), da `/profilo` o sidebar.

**`/invita`** — aggiornamento copy rispetto a oggi:

| Elemento | Copy |
| --- | --- |
| Titolo | `Invita una persona` |
| Corpo | `Manda questo invito per **{nomeComunitàAttiva}**. Chi lo apre entra solo qui, non nelle altre comunità che hai.` |
| Corpo (seconda riga) | `Chi apre il link scrive nome, luogo e due righe sulla persona. Poi sceglie se entrare come membro o referente.` |
| Blocco link | URL selezionabile (invariato come pattern) |
| Link | `Apri l’invito` · `Copia il link` |
| Conferma copia | `Link copiato.` |
| Meta | `Il codice del tuo invito è {codice}.` |

**Testo da mandare a mano** (ciò che l’API comporrà in `shareText`; il frontend mostra il blocco o il testo ricevuto):

```
{nomeInvitante} ti invita in {nomeComunitàAttiva}, su Communia.
È un invito personale: usalo tu e non inoltrarlo. Vale per una sola persona.

Il tuo codice: {codice}

Dal telefono: apri Communia e inserisci il codice all’ingresso.
Dal computer: {webUrl}

Se il codice non funziona, chiedi un invito nuovo a chi te l’ha mandato.
```

Se manca il nome invitante (bootstrap), prima riga: `Ti invitano in {nomeComunitàAttiva}, su Communia.`

### 5. Secondo invito (sessione già aperta)

**Non** si crea una seconda persona. Il codice di un’altra comunità diventa un **avviso** in `/avvisi`.

**Ingressi del codice con sessione:**

- **`/`** con codice invio → elaborazione lato server → redirect `/avvisi` (menu può mostrare badge).
- **`/onboarding?codice=…`** con sessione → stesso effetto; **non** mostrare più `Sei già dentro` / `Esci`.

Schermata intermedia opzionale su `GuestTemplate` se serve feedback prima degli avvisi:

| Titolo | `Invito registrato` |
| Corpo | `L’invito per {nomeComunità} è negli avvisi. Accettalo quando vuoi entrare lì.` |
| Primario | `Vai agli avvisi` |

**Avviso in lista** (tipo invito pendente; pattern `ListRow` / `NoticeCard`):

| Campo | Copy |
| --- | --- |
| Titolo | `Invito in {nomeComunità}` |
| Corpo | `{nomeInvitante} ti invita. Accetta per entrare solo in questa comunità.` |
| Meta non letto | `Nuovo` |
| Meta letto | `Letto` |

**Azioni**

| Gesto | Effetto |
| --- | --- |
| Tap su **Accetta** (primario inline o azione dedicata sulla riga) | Aggiunge appartenenza **solo** a quella comunità → `/scelta-ruolo?comunita=…` **senza** rifare nome, foto, racconto |
| Tap sulla riga (se non c’è bottone separato) | Segna letto **solo** se il design usa tap riga = leggi; **non** entra. Preferenza prodotto: bottone esplicito `Accetta` sulla riga invito per evitare ingressi accidentali |
| Segna letto | Aggiorna meta a `Letto`; **non** crea appartenenza |
| Nessun «Rifiuta» | L’avviso resta finché non si accetta |

Dopo accettazione, **`/scelta-ruolo`** con titolo `Come entri in {nomeComunità}?` (stessi chip e primario del primo ingresso). Poi `/bacheca` nella nuova comunità attiva (**senza** `/introduzione`).

**Errori sul codice** (porta, onboarding, o accettazione):

| Caso | Titolo / nota | Corpo |
| --- | --- | --- |
| Codice non valido | `Questo invito non è valido` | `Il codice non corrisponde a nessuno. Chiedi un link nuovo.` |
| Codice già consumato | `Invito già usato` | `Questo codice non può essere usato di nuovo. Chiedi un invito nuovo.` |
| Già dentro quella comunità | `Sei già in questa comunità` | `Hai già un’appartenenza in {nomeComunità}. Cambia comunità dal menu.` + link testuale `Apri il menu` (solo hint, non apre il menu da solo) |

### 6. Switch comunità

Dal menu → riga comunità non attiva → comunità attiva cambia → `/bacheca`.

Profilo, mappa, inviti emessi, conteggi bacheca, avvisi **operativi** (messaggi, eventi, scambi) si aggiornano al contesto nuovo. Nome, foto e racconto sul profilo restano quelli della persona; luogo, punto, reputazione, ore, data ingresso e ruolo mostrati sono dell’appartenenza **attiva**.

---

## Schermate toccate (dettaglio)

### Porta `/`

Copy esistenti invariati salvo comportamento sessione.

| Stato | Vista |
| --- | --- |
| Senza sessione | Come spec visiva |
| Con sessione | Redirect `/bacheca` (non si «riesce» l’ingresso dalla porta se già loggati, salvo invio codice) |
| Codice vuoto | `Manca il codice. Chiedilo a chi è già dentro.` |
| Con sessione + codice altra comunità | Crea avviso invito → `/avvisi` (o schermata `Invito registrato` poi avvisi) |
| Codice invalido / già usato / già membro | `note` o pannello con copy errori tabella sopra |

Titolo resta `Questa comunità è su invito`.

### Onboarding `/onboarding`

**Primo ingresso (nessuna sessione)**

| Elemento | Copy |
| --- | --- |
| Titolo | `Entra con un invito` |
| Lead valido | `Invito per {nomeComunità}. {nomeInvitante, se c’è: «di {nomeInvitante}. »}Nome, paese, due righe. Il punto sulla mappa è facoltativo.` |
| Label / hint | Invariati (spec visiva) |
| Primario | `Continua` → `/scelta-ruolo` dopo salvataggio bozza identità |

**Con sessione** (link o codice altra comunità): non mostrare il form identità; flusso avviso come §5.

| Stato | Copy |
| --- | --- |
| Senza codice | `Manca l’invito` · `Torna all’ingresso` |
| Invito non valido | `Questo invito non è valido` |

**Tolto:** stato `Sei già dentro` con `Esci` per aprire un altro invito.

Letture: `GET` anteprima invito → `valid`, `inviterName`, **`communityName`**.  
Scritture: persona + bozza appartenenza (luogo, punto) prima della scelta ruolo; ruolo e consumo invito al passo `/scelta-ruolo`.

### Profilo `/profilo`

| Elemento | Copy / comportamento |
| --- | --- |
| Nome titolo | `{nomePersona}` (persona) |
| Meta sotto nome | `In {nomeComunitàAttiva} dal {dataIngressoAppartenenza}. {luogoAppartenenza}.` |
| Meta ruolo | `Ruolo: Referente` o `Ruolo: Membro` (`Type/Meta` `bark`) |
| Reputazione / ore | Valori dell’appartenenza attiva (invariato layout) |
| Campi modificabili | `Dove abiti` → salva su appartenenza; `Cosa ti va di scambiare` → salva su **persona** (`about`); foto → **persona** |
| Posizione mappa | Punto dell’appartenenza attiva |
| `Invita una persona` | Invariato come link |

Non si mostra un elenco di tutte le comunità sul profilo: lo switch resta nel menu.

### Avvisi `/avvisi`

Lead invariato: `Messaggi, scambi conclusi e eventi. Niente suoni e niente invii fuori dall’app.`

| Stato | Copy |
| --- | --- |
| Vuoto | `Nessun avviso.` |
| Invito pendente | Riga dedicata con `Accetta` (§5) |
| Altri avvisi | Solo comunità **attiva** (eventi, scambi, messaggi già oggi) |

Gli inviti ad **altre** comunità sono l’unica eccezione: compaiono qui finché non accettati, anche se riguardano un’altra comunità rispetto a quella attiva.

### Introduzione `/introduzione`

Invariata. `introSeen` è della persona. Primo ingresso: dopo scelta ruolo, prima di `/bacheca`. Seconda comunità: si salta.

---

## Stati vuoti della comunità nuova

Dopo creazione o primo ingresso in comunità senza dati, valgono **gli stati vuoti già in spec** (bacheca, calendario, enciclopedia, messaggi, scambi, avvisi operativi, mappa con solo il proprio pin).

---

## Pezzi UI (riuso)

- `GuestTemplate`, `AppTemplate`, `Field`, `Button`, `ChoiceGroup` + `Chip`, `ListRow`, `userMenuButton`, `Pin`, `Logo/Esteso`, `Type/*`.
- Nessun nuovo atomo colore; `goldenrod` solo dove già previsto.
- Separatore menu: `View` con `border-mist`, non nuovo componente obbligatorio.

---

## Letture e scritture (prodotto, non HTTP)

| Azione | Legge | Scrive |
| --- | --- | --- |
| Anteprima invito | Validità, invitante, nome comunità destinazione | — |
| Onboarding | — | Persona (nome, about); appartenenza (luogo, punto) |
| Scelta ruolo | Elenco comunità in sospeso | `role` su appartenenza; completa ingresso; consumo invito |
| Sessione | Persona, elenco appartenenze, comunità attiva | — |
| Switch | — | Comunità attiva |
| Crea comunità | — | Comunità (nome); appartenenza referente |
| Invito | Comunità attiva | Invito legato a quella comunità |
| Codice con sessione | — | Avviso invito pendente |
| Accetta da avvisi | Avviso invito | Appartenenza; poi ruolo |
| Profilo | Persona + appartenenza attiva | Persona (photo, about); appartenenza (place, punto) |
| Tutte le tab in-app | Dati filtrati per comunità attiva | Contenuti sempre nella comunità attiva |

---

## Fuori da questo taglio (frontend / Figma)

Implementazione in `apps/mobile`, telai Figma, aggiornamento esplicito del contratto frontend: task successivi. Questa spec non modifica [`2026-12-05-frontend-contratto.md`](2026-12-05-frontend-contratto.md): il frontend lo allineerà quando implementa.

---

## Buchi da chiudere prima di implementare (per backend / dominio)

1. **Payload anteprima invito** deve includere `communityName` (e id comunità) oltre a `inviterName`.
2. **Tipo avviso** «invito pendente» con riferimento a invito/comunità e azione `Accetta` distinta da «segna letto».
3. **Regola badge:** se inviti pendenti sono sempre visibili in `/avvisi`, confermare che il conteggio non letti li include anche quando la comunità attiva è un’altra.
4. **Ordine transazioni** onboarding: persona + appartenenza senza ruolo → scelta ruolo atomica; definire cosa succede se si abbandona `/scelta-ruolo` a metà.
5. **Redirect dopo switch:** spec assume `/bacheca`; confermare che rotte profonde (es. `/chat/[id]`) tornano indietro o 404 se il thread non esiste nella nuova comunità.
6. **Nome comunità nel seed:** migrazione deve creare record comunità `Ca Bortolani · Valsamoggia` e ruoli Luigi / altri.

Nessuno di questi richiede decisioni di prodotto nuove oltre a quanto già in US; servono scelte tecniche nel dominio e in `docs/api/v1.md`.
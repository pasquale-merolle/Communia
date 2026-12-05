# Communia: navigazione, menu della persona, scambi conclusi

Data: 4 dicembre 2026  
Stato: **da approvare** (direzione già accettata; questa spec è il contratto).  
Non sostituisce il sistema visivo. Lo usa. Insieme sono il contratto di ciò che si vede: l’indice è [`README.md`](README.md).

File Figma della persona (copia editabile): [Communia — sistema visivo (Copy)](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-)  
`fileKey`: `MAiPWb7RDOpLfy7fiCC0ui` · pagina `Schermate` `0:1`

Il mock non sostituisce questa spec. Gli id dei frame nuovi o cambiati in modo sostanziale stanno in fondo.

## Intent

Le sezioni della comunità sono quattro: Bacheca, Mappa, Calendario, Enciclopedia. Profilo, avvisi e messaggi sono della persona: si aprono dal suo volto, non da una tab.

Gli scambi conclusi si raggiungono da una riga in cima alla bacheca, non da un testo perso nel feed e non da una quinta tab.

## Perché

Cinque voci stringono la tab bar e mettono Chat e Profilo allo stesso livello dei luoghi della comunità. L’enciclopedia oggi si apre solo dal profilo. Gli scambi conclusi hanno rotta (`/scambio-concluso`) ma l’unico ingresso visibile è il text link `{n} scambi conclusi nella comunità` in bacheca: non si legge come una meta. L’elenco «Scambi a cui hai preso parte» sul profilo è un’altra cosa e non porta a quella pagina.

## Non cambia

- Rotte: `/profilo`, `/avvisi`, `/chat`, `/chat/[id]`, `/enciclopedia`, `/enciclopedia/[id]`, `/scambio-concluso`, `/invita`, e tutte le altre già nominate nel sistema visivo. Nessun rename.
- Porta e onboarding: niente menu, niente disco. L’ingresso resta solo su invito.
- Dopo «segna concluso», si arriva ancora su `/scambio-concluso` (`router.replace` da `/concludi`). È l’arrivo, non l’ingresso.
- Contenuto di mappa, calendario, thread, enciclopedia, annuncio, invita. Il thread desktop resta lista | conversazione.
- «Invita una persona» resta sul profilo. In sidebar desktop resta la riga `Invita un vicino` in fondo, non è una tab. Sul telefono non entra in tab bar.
- Cosa conta come scambio, reputazione, ore, banner dei dati.
- Palette. `goldenrod` solo sul badge con il conteggio degli avvisi non letti, sui pin e sui segni già previsti (luogo, scambio concluso). Non su bottoni, tab, link o sulla riga degli scambi.
- Hero fotografico in testa, contenuto su `paper`, tab in basso sul telefono, sidebar a sinistra sul desktop. Nessuna quinta tab. Nessun drawer a tutta altezza.

## Decisioni

### Quattro sezioni

Ordine, identico in tab bar e in sidebar:

1. Bacheca
2. Mappa
3. Calendario
4. Enciclopedia

Via Chat. Via Profilo. L’enciclopedia non è più un link del profilo.

### Dove sta il bottone, e dove sta il marchio

Il componente si chiama `userMenuButton`. Il disco non è un marchio e non contiene il pittogramma. In ogni schermata dentro l’app c’è ancora un solo marchio.

**Telefono.** Nell’overlay dell’hero (Expanded e Collapsed) l’ordine torna quello di prima, a sinistra: marchio, poi titolo della sezione. Il marchio non è più il pittogramma verde: sulla foto non si legge. Si usa `Logo White` (`2022:3589`), la versione bianca già nel file. `userMenuButton` sta in alto a destra, nello stesso overlay. `Logo/Esteso` non sale sull’hero mobile.

**Desktop.** La sidebar ricomincia da `Logo/Esteso`. Niente disco sopra il wordmark. Sotto, le quattro voci, lo spazio, `Invita un vicino` e `I dati sono nella comunità.` Il disco sta in alto a destra nell’hero (Expanded e Collapsed). L’hero non prende un secondo marchio.

**Porta e onboarding.** Il marchio resta nel pannello di ingresso. Non si sposta. Lì è su `paper`, quindi il verde si legge e non si sostituisce.

**Hero Collapsed (telefono).** Stessa riga: `Logo White` a sinistra, titolo, `userMenuButton` a destra.

### `userMenuButton`

Due varianti, nient’altro:

| Variante | id | Che cosa si vede |
| --- | --- | --- |
| `Stato=Chiusa` | `2034:2191` | Solo il disco |
| `Stato=Aperta` | `2034:2196` | Lo stesso disco e, sotto, il menu |

Il set è `userMenuButton` (`2034:2209`). È un’istanza in ogni schermata dentro l’app. Porta e onboarding non ce l’hanno. `Chrome/MenuButton` e `Chrome/AccountMenu` non ci sono più: non restano due bottoni.

Un tap apre, un altro tap chiude. Si chiude anche toccando fuori e dopo aver scelto una voce. Non è un drawer. Lo stato aperto non è un pannello scollegato: è la variante `Stato=Aperta`.

Il menu si ancora sotto il disco e si allinea al suo bordo destro, così non esce dallo schermo. Larghezza 232. Fondo `paper`, raggio 16, hairline `mist`, ombra bassa verde (`forest` ~14%, y 4, blur 16).

Tre voci, in quest’ordine:

1. Profilo
2. Avvisi
3. Messaggi

La voce della rotta corrente ha fondo `leafWash` e testo `leafInk`. Le altre, testo `leafText`. `/chat` e `/chat/[id]` accendono Messaggi. `/invita` non accende nessuna voce.

Sulle rotte del menu nessuna tab è accesa. Il disco non ha un anello: il componente ha solo chiuso e aperto.

### Badge con il conteggio

Se c’è almeno un avviso non letto, sul bordo del disco (in alto a destra) c’è il numero, non un puntino. Nel mock è `3`: `leafInk` su fondo `goldenrod`, anello `paper` perché si stacchi dalla foto. A zero il badge non c’è.

Il numero non conta i messaggi. I messaggi non hanno badge.

Nella voce Avvisi, solo se n > 0, la meta in `bark` resta: `1 non letto` oppure `{n} non letti`. A zero la voce non ha meta. Niente dorato sulla voce: il dorato è solo il badge.

Il link «Avvisi» e la campanella dell’header non sono un ingresso. `Chrome/HeaderPaper` non mostra la campanella.

### Foto del profilo

Sul profilo, sopra il nome, un disco da 72px. È lo stesso volto del bottone.

- Senza foto: fondo `cardEarth`, iniziale del nome in `leafInk`. L’iniziale è la prima lettera del nome, maiuscola (`Pasquale` → `P`).
- Con foto: la foto a riempimento, ritaglio tondo. Niente iniziale sopra.
- Sotto il disco: `Scegli una foto` se non c’è, `Cambia foto` se c’è. Con la foto, sotto, `Togli la foto`.
- Mentre salva: il disco resta quello di prima, attenuato, e sotto si legge `Salvataggio…`. Il bottone in alto non lampeggia vuoto.
- Se il salvataggio fallisce: si tiene il volto precedente e sotto, su fondo `note`, `Non siamo riusciti a salvare la foto. Riprova.`

La scelta del file è il foglio di sistema (libreria o fotocamera, se il telefono la offre). Non si disegna un gestore di file.

Tolta l’enciclopedia dal profilo, il link `Invita una persona` resta.

### Ingresso agli scambi conclusi

Un solo ingresso, sulla bacheca, prima di conteggio, cerca, chip e annunci. Anche con la bacheca vuota e anche con i filtri attivi: non è un risultato, è una meta.

È una riga, non un text link.

- Titolo: `Scambi conclusi`
- Meta, se n > 0: `{n} nella comunità`
- Meta, se n = 0: `Nessuno, per ora`
- Fondo `leafWash`, raggio 14, testo titolo `leafInk`, meta `bark`. Niente dorato: il dorato dello scambio concluso resta sulla pagina di destinazione e sui pin.

Nel mock con annunci: `8 nella comunità` (non si confonde con i 12 annunci). Nella bacheca vuota: `Nessuno, per ora`.

Si toglie il text link `{n} scambi conclusi nella comunità`.

Sul profilo l’elenco «Scambi a cui hai preso parte» resta l’elenco personale e non naviga a `/scambio-concluso`. Sotto il titolo dell’elenco:

`Questo elenco è solo tuo. Il diario della comunità è Scambi conclusi, in bacheca.`

Vuoto dell’elenco, come oggi: `Ancora nessuno. Un messaggio non entra in questo elenco.`

### Tab attiva

| Rotta | Tab accesa |
| --- | --- |
| `/`, `/onboarding` | nessuna chrome, niente disco |
| `/bacheca` | Bacheca |
| `/annuncio/[id]`, `/nuovo`, `/scambio-concluso`, `/concludi` | Bacheca |
| `/mappa` | Mappa |
| `/calendario`, `/evento-nuovo` | Calendario |
| `/enciclopedia`, `/enciclopedia/[id]` | Enciclopedia |
| `/profilo`, `/invita` | nessuna |
| `/avvisi` | nessuna |
| `/chat`, `/chat/[id]` | nessuna |

`Active=Nessuna` sui master di tab bar e sidebar è lo stato delle rotte del menu. `Active=Chat` e `Active=Profilo` non esistono più.

## Schermate toccate

Dentro l’app, ogni coppia mobile/desktop già nel file: il chrome (disco, quattro voci, tab giusta). In più:

| Schermata | Cosa si vede di nuovo |
| --- | --- |
| Bacheca, anche vuota | Riga `Scambi conclusi` in cima al contenuto |
| Bacheca, stato menu aperto (mobile e desktop) | Istanza `userMenuButton` `Stato=Aperta` |
| Profilo | Disco con iniziale, `Scegli una foto`, niente link Enciclopedia |
| Profilo con foto | Disco fotografico, anche sul bottone in alto. `Cambia foto`, `Togli la foto` |
| Enciclopedia elenco e voce | Tab e voce di sidebar Enciclopedia accese |
| Messaggi, thread, Avvisi, Invita, Profilo | Nessuna tab accesa |
| Header di carta | Senza campanella |

Porta, onboarding e i loro stati di errore non cambiano.

## Stati

| Stato | Vista |
| --- | --- |
| Menu chiuso | Variante `Stato=Chiusa`: solo il disco. Badge con il numero se ci sono avvisi non letti. |
| Menu aperto | Variante `Stato=Aperta`: disco e menu sotto, allineato a destra. La voce corrente in `leafWash`. |
| Badge assente | Disco senza numero. Voce Avvisi senza meta. |
| Badge presente | Numero su `goldenrod`, esempio `3`. Meta `1 non letto` o `{n} non letti`. |
| Avatar assente | Iniziale su `cardEarth`. Azione `Scegli una foto`. |
| Avatar con foto | Foto tonda. `Cambia foto` e `Togli la foto`. Il disco in alto mostra la stessa foto. |
| Errore di caricamento | Volto precedente. `note`: `Non siamo riusciti a salvare la foto. Riprova.` |
| Salvataggio | `Salvataggio…`, disco attenuato, volto precedente. |
| Avvisi vuoti | Come oggi: titolo `Avvisi`, lead `Messaggi, scambi conclusi e eventi. Niente suoni e niente invii fuori dall’app.`, corpo `Nessun avviso.` |
| Messaggi vuoti | Come oggi: `Non hai ancora messaggi. Si scrive a partire da un annuncio.` |
| Scambi, n = 0 | La riga in bacheca resta, meta `Nessuno, per ora`. |
| Bacheca vuota | La riga resta sopra `La bacheca è vuota. Metti il primo annuncio.` |

## Testi

Pronti da mettere in interfaccia.

- Tab e sidebar: `Bacheca` · `Mappa` · `Calendario` · `Enciclopedia`
- Bottone: accessibilità `Il tuo menu`. Con avvisi non letti: `Il tuo menu, 1 avviso non letto` oppure `Il tuo menu, {n} avvisi non letti`. Nel mock: `Il tuo menu, 3 avvisi non letti`.
- Voci: `Profilo` · `Avvisi` · `Messaggi`
- Meta avvisi: `1 non letto` · `{n} non letti`
- Riga bacheca: `Scambi conclusi` · `{n} nella comunità` · `Nessuno, per ora`
- Accessibilità della riga: `Scambi conclusi, {n} nella comunità` oppure `Scambi conclusi, nessuno per ora`
- Profilo, azioni foto: `Scegli una foto` · `Cambia foto` · `Togli la foto` · `Salvataggio…`
- Errore foto: `Non siamo riusciti a salvare la foto. Riprova.`
- Elenco personale: `Scambi a cui hai preso parte`
- Chiarimento: `Questo elenco è solo tuo. Il diario della comunità è Scambi conclusi, in bacheca.`
- Vuoto personale: `Ancora nessuno. Un messaggio non entra in questo elenco.`
- Si tolgono: il link `Enciclopedia` sul profilo, il text link `{n} scambi conclusi nella comunità`, la campanella o il link `Avvisi` nell’header.

Resta `Invita una persona` sul profilo e `Invita un vicino` in fondo alla sidebar desktop.

## Token

Già nella collezione Figma `Communia` (stile Carta e collina). Nessun colore nuovo. I token colore nel codice sono già quelli della collezione (`linen` #F4EFE2, `paper` #FFFEF6, `forest` #1F6B32 e gli altri). Il file resta la fonte.

| Token | Uso qui |
| --- | --- |
| `paper` | Pannello del menu, anello del badge perché il numero si stacchi dalla foto |
| `leafWash` | Voce di tab/sidebar accesa, voce di menu corrente, riga Scambi conclusi |
| `leafInk` | Titoli di voce accesa, iniziale, numero del badge, titolo della riga |
| `leafText` | Voci non accese |
| `bark` | Meta (`8 nella comunità`, `3 non letti`, `Nessuno, per ora`) |
| `cardEarth` | Disco senza foto |
| `forest` | Ombra del pannello |
| `goldenrod` | Solo il fondo del badge con il conteggio |
| `mist` | Hairline del pannello |
| `note` | Errore di salvataggio della foto |
| `sidebar` | Fondo sidebar, invariato |

Tipografia di interfaccia: Inter nel file (in prodotto `system-ui`). Iniziale e titoli di riga in Semi Bold. Meta 12–13. Il wordmark resta PT Serif dentro `Logo/Esteso`, e non si riscrive.

## File Figma

Pagina `Schermate` (`0:1`). Le sezioni si spostano intere, nell’ordine delle quattro tab e poi delle mete del menu:

1. `01 · Ingresso`
2. `02 · Bacheca` — qui anche la riga Scambi conclusi e lo stato menu aperto
3. `03 · Mappa`
4. `04 · Calendario`
5. `05 · Enciclopedia`
6. `06 · Profilo` — iniziale, e la coppia con foto
7. `07 · Avvisi`
8. `08 · Messaggi`
9. `09 · Scambi`

`userMenuButton` sta nell’overlay dell’hero, in alto a destra. Sul telefono a sinistra c’è `Logo White`. La sidebar desktop riparte da `Logo/Esteso`. `Chrome/HeaderPaper` non ha la campanella. `Chrome/MenuButton` e `Chrome/AccountMenu` sono tolti.

### Nodi

| Nodo | id |
| --- | --- |
| `userMenuButton` | `2034:2209` |
| `Stato=Chiusa` | `2034:2191` |
| `Stato=Aperta` | `2034:2196` |
| `Logo White` | `2022:3589` |
| `Chrome/Avatar` | `2024:2006` |
| `Chrome/TabBar` | `3:149` |
| `Chrome/Sidebar` | `3:294` |
| Overlay hero mobile Expanded / Collapsed | `29:1490` / `29:1505` |
| Overlay hero desktop Expanded / Collapsed | `29:1536` / `29:1541` |
| `Menu aperto / mobile 390×844` | `2030:1951` |
| `Menu aperto / desktop 1280×800` | `2030:1987` |
| `Profilo con foto / mobile 390×844` | `2030:2013` |
| `Profilo con foto / desktop 1280×800` | `2030:2036` |

L’istanza chiusa arriva da quei master dell’hero, quindi è su tutte le schermate dentro l’app (non sulla porta né sull’onboarding). Sui due frame «Menu aperto» si vede la variante `Stato=Aperta`.

## Prototipo

Pagina `Prototipo` (`2039:2103`). I frame di `Schermate` non sono stati spostati: sulla pagina nuova ci sono solo i cloni, in due gruppi affiancati, `Telefono` e `Desktop`.

Flow starting point, il primo è il telefono:

1. `Telefono` — Porta mobile clonata (`2039:2106`)
2. `Desktop` — Porta desktop clonata (`2039:3134`)

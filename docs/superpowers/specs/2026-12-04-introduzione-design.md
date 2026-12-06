# Communia: introduzione al primo ingresso

Data: 4 dicembre 2026  
Riallineata: **6 dicembre 2026**. Il file Figma è la fonte visiva: se questa spec dissente, si aggiorna la spec, non il canvas.  
Stato: lettura dei telai `10 · Introduzione` (`2061:2103`). Titoli a schermo: **Casa**, **Dono**, **Ritrovo**, **Fiducia**. Ogni passo ha un’illustrazione nella famiglia del pittogramma verde (cuore-braccia).

Non sostituisce il sistema visivo né la navigazione. Li usa, e non li ridisegna. Indice: [`README.md`](README.md). Pezzi e `Type/*`: [`2026-12-05-atomic-design.md`](2026-12-05-atomic-design.md) (atomo prodotto `DisplayTitle` per il titolo di passo).

File Figma della persona (copia editabile, lo stesso già in uso): [Communia — sistema visivo (Copy)](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-)  
`fileKey`: `MAiPWb7RDOpLfy7fiCC0ui` · pagina `Schermate` `0:1` · sezione `10 · Introduzione` `2061:2103`

Il canvas è la verità. Questa spec è la lettura. Gli id dei frame stanno in fondo.

## Intent

Chi entra la prima volta legge, in quattro schermate, che cos’è Communia da queste parti: la casa, il dono in ore, il ritrovo nei quattro angoli, la fiducia su invito. Poi va in bacheca. Chi è già passato non la rivede all’ingresso. Dal profilo si può riaprire, e alla fine si torna al profilo.

## Perché

La porta dice solo che si entra con un invito. Non dice che il saldo è in ore, né che bacheca, mappa, calendario ed enciclopedia sono i quattro posti della comunità. Un carosello fotografico non è il tono: le illustrazioni sono della stessa famiglia del pittogramma verde, senza una seconda parola «Communia».

## Non cambia

- La porta `/`: stessi testi, stesso pannello, stesso hero. Niente introduzione sopra la porta.
- `/onboarding`: resta il modulo dell’invito (nome, luogo, due righe). Non diventa questo flusso.
- Tab, sidebar, `userMenuButton`, hero fotografico, foto del profilo, riga `Scambi conclusi`. Su queste quattro schermate non compaiono.
- Rotte già nominate nel sistema visivo e nella navigazione. Si aggiunge solo `/introduzione`.
- Casi d’uso: entrare, invitare, pubblicare, scrivere, segnare uno scambio concluso, reputazione, ore. Il segno «già vista» non è un caso d’uso nuovo: è un segno sulla persona. L’orchestratore assegna dove sta il dato, dopo.
- Palette. Token già definiti. `goldenrod` solo sul pin dell’illustrazione dei luoghi (`Illu/Intro/Luoghi`), se c’è. Non su bottoni, link o puntini.
- I frame già nel file (porta, onboarding, bacheca, profilo, prototipo e il resto). Non si spostano, non si ridisegnano, non si rinominano. La pagina `Prototipo` non si tocca. **Questa lettura non scrive sul canvas.**

## Rotta e quando si apre

Rotta nuova: `/introduzione`. Senza tab e senza menu, come la porta.

| Stato | Quando | Dove si arriva |
| --- | --- | --- |
| Prima volta | La persona è dentro e il segno manca. Succede prima della bacheca, anche a chi entra adesso e a chi era già dentro prima di questa schermata. | `/introduzione`, schermata 1 (Casa) |
| Già vista | L’ingresso successivo, segno presente. | Bacheca. Il flusso non si apre. |
| Rilettura | Dal profilo, `Rivedi l’introduzione`. Il segno non si cancella. | `/introduzione`, schermata 1 (Casa). Alla fine si torna al profilo, non in bacheca. |

La schermata della porta non cambia. Cambia solo l’atterraggio interno: se il segno manca, la prima meta è `/introduzione` e non `/bacheca`.

Finché non si sa se il segno c’è, non si mostra il flusso a chi l’ha già visto: niente lampo dell’introduzione e poi la bacheca.

`Salta` (su tutte e quattro) e il primario dell’ultima schermata segnano l’introduzione come vista, solo se il segno mancava. In rilettura il segno resta com’è.

- Prima volta: `Salta` e `Entra in comunità` vanno in bacheca.
- Rilettura: `Salta` e `Torna al profilo` vanno al profilo.

`Avanti` non segna il flusso come visto. Porta solo alla schermata successiva.

Nel prodotto `Salta` **esce** dal flusso. Non va al passo 4.

Non ci sono stati di vuoto, errore o invito su queste schermate. L’invito resta sulla porta e su `/onboarding`.

## Profilo

Insieme a `Invita una persona`, un link: `Rivedi l’introduzione`. Stesso trattamento del link invito (testo `leafInk`). Non si rimette il link `Enciclopedia`: quella resta una tab, come nella spec di navigazione.

In rilettura il primario dell’ultima schermata è `Torna al profilo`. All’ingresso è `Entra in comunità`. Le illustrazioni e i testi delle quattro schermate non cambiano.

## Schermate

Quattro passi, stesso telaio. Telefono `390×844`. Desktop `1280×800`: fondo `linen` a tutto schermo, colonna centrata 440px, stesso contenuto del telefono. Niente tab bar, niente `userMenuButton`, niente hero fotografico, niente sidebar. Telaio proprio: non `GuestTemplate` né `AppTemplate`.

### Telaio mobile (`2063:2128` e gemelli)

Fondo `linen`. Colonna a tutta larghezza.

- Padding: **pt 48**, **pb 28**, **px 24**
- Gap verticale tra i blocchi: **12**
- Illustrazione: **220×264**, centrata, sfondo trasparente

### Telaio desktop (`2063:2163` e gemelli)

Fondo `linen` a tutto schermo. Colonna **440** centrata.

- Padding colonna: **px 28**, **py 8**
- Gap verticale: **16**
- Illustrazione: circa **240×288**, stessa figura del telefono

### Ordine, dall’alto

1. `Logo/Esteso` una volta, in alto a sinistra della colonna. Pittogramma **36px** + gap **8** + wordmark `Type/Display` **28** PT Serif Regular, `leafInk`. Niente slogan sotto il marchio.
2. Illustrazione, centrata. Non è un secondo marchio: la parola Communia non sta nell’immagine.
3. Quattro puntini, centrati sotto l’illustrazione. Quello del passo attivo è `forest`. Gli altri sono `mist`. Diametro 8, distanza 8. Non sono dorati.
4. Titolo del passo: Inter Semi Bold **28** / leading **34** / `leafInk`. In prodotto è l’atomo **`DisplayTitle`**. Non è `Type/Title` (22 Inter) e non è `Type/Display` (PT Serif 28, solo wordmark).
5. Corpo: `Type/Body` **16**, `leafText`, leading circa **24**. **Niente lead 18.**
6. In fondo, il primario e sotto `Salta`, sempre visibile.

Il primario è l’istanza di `Button/Primary` già nel file: fondo `forest`, testo bianco Inter Semi Bold **16**, raggio pieno, **larghezza della colonna**.

`Salta` è `Type/Label` **16** Semi Bold, `leafInk`, **non sottolineato**. Non è un secondo bottone e non è `goldenrod`.

Sul telefono il blocco titolo–azioni sta nella metà bassa, con il primario ancorato in basso sopra l’area sicura. Sul desktop la colonna è centrata in verticale se avanza spazio, senza una card e senza un telefono disegnato dentro il frame.

Accessibilità: i puntini si leggono `Passo 1 di 4`, `Passo 2 di 4`, `Passo 3 di 4`, `Passo 4 di 4`. L’illustrazione è decorativa. Il marchio si legge una volta.

Il mock Figma mostra le etichette del primo ingresso. La rilettura cambia solo la destinazione di `Salta` e, sull’ultima schermata, la scritta del primario.

### 1 · Casa (ex Lo spirito)

- Titolo: `Casa`
- Corpo: `Communia nasce intorno a Ca’ Bortolani, in Valsamoggia. Non è un negozio e nemmeno un social: è uno spazio per vicini che si conoscono già, o che hanno voglia di farlo, con calma. Si offre quello che avanza e si chiede quello che serve, senza dare un prezzo a ogni favore. Così si resta vicini anche quando non ci si incrocia tutti i giorni.`
- Primario: `Avanti`
- Link: `Salta`
- Puntino 1 acceso
- Illustrazione: `Illu/Intro/Spirito` `2063:2103` — due braccia che formano un cuore aperto, la stessa costruzione del pittogramma `Logo/Communia`, più grande, con una curva morbida di collina sotto. Gradient `#7CB342` → `#2E7D32`. Vettore piatto, forme organiche arrotondate. Niente testo, niente foto, niente volti.

### 2 · Dono (ex Gli scambi)

- Titolo: `Dono`
- Corpo: `In Communia c’è uno scambio quando qualcosa passa davvero da una persona all’altra: un cesto di verdure, un’ora nell’orto, un passaggio in macchina, un aiuto in casa. Per tenerne traccia usiamo le ore: quando dai tempo il tuo saldo sale, quando ne ricevi scende. Non è un debito in denaro né una multa, è solo un modo per ricordare chi ha dato una mano e chi l’ha ricevuta.`
- Primario: `Avanti`
- Link: `Salta`
- Puntino 2 acceso
- Illustrazione: `Illu/Intro/Scambi` `2063:2104` — due mani che si passano un vasetto grande, ben leggibile. Stessi due verdi. Niente testo.

### 3 · Ritrovo (ex I luoghi)

- Titolo: `Ritrovo`
- Corpo (`Type/Body`; Inter Bold sulle parole **bacheca**, **mappa**, **calendario**, **enciclopedia**): `In bacheca si chiede e si offre, con annunci chiari e senza rumore. Sulla mappa vedi chi abita da queste parti e, se vuoi, ti fai trovare anche tu, senza bisogno di indicare la porta di casa. Il calendario raccoglie incontri, mercatini e giornate insieme. L’enciclopedia custodisce quello che impariamo: una ricetta, il nome di una pianta, un gesto che vale la pena ripetere. Non sono quattro app diverse, ma quattro angoli dello stesso posto.`
- Primario: `Avanti`
- Link: `Salta`
- Puntino 3 acceso
- Illustrazione: `Illu/Intro/Luoghi` `2063:2105` — quattro segni piccoli e rotondi in grappolo — una bacheca, un pin, una pagina di calendario, un libro aperto. Stessi verdi. Solo il pin può essere `goldenrod` (`#DAA520`).

### 4 · Fiducia (ex Il cerchio)

- Titolo: `Fiducia`
- Corpo: `In Communia si entra con il codice di qualcuno che c’è già. Così il cerchio resta fatto di vicini, non di sconosciuti. Quando ti senti pronto, puoi invitare qualcuno con un link tutto tuo. Non è da far girare a caso: si sceglie persona per persona, come quando fai il nome di qualcuno di cui ti fidi.`
- Primario, primo ingresso: `Entra in comunità`
- Primario, rilettura: `Torna al profilo`
- Link: `Salta` (primo ingresso → bacheca; rilettura → profilo)
- Puntino 4 acceso
- Illustrazione: `Illu/Intro/Cerchio` `2063:2106` — due mani che si stringono. Stessi verdi. Niente testo, niente volti, niente parola Communia.

## Testi

Pronti da mettere in interfaccia. Nessun altro testo su queste schermate. Nessun lead.

- Titoli: `Casa` · `Dono` · `Ritrovo` · `Fiducia`
- Corpo 1: `Communia nasce intorno a Ca’ Bortolani, in Valsamoggia. Non è un negozio e nemmeno un social: è uno spazio per vicini che si conoscono già, o che hanno voglia di farlo, con calma. Si offre quello che avanza e si chiede quello che serve, senza dare un prezzo a ogni favore. Così si resta vicini anche quando non ci si incrocia tutti i giorni.`
- Corpo 2: `In Communia c’è uno scambio quando qualcosa passa davvero da una persona all’altra: un cesto di verdure, un’ora nell’orto, un passaggio in macchina, un aiuto in casa. Per tenerne traccia usiamo le ore: quando dai tempo il tuo saldo sale, quando ne ricevi scende. Non è un debito in denaro né una multa, è solo un modo per ricordare chi ha dato una mano e chi l’ha ricevuta.`
- Corpo 3: `In bacheca si chiede e si offre, con annunci chiari e senza rumore. Sulla mappa vedi chi abita da queste parti e, se vuoi, ti fai trovare anche tu, senza bisogno di indicare la porta di casa. Il calendario raccoglie incontri, mercatini e giornate insieme. L’enciclopedia custodisce quello che impariamo: una ricetta, il nome di una pianta, un gesto che vale la pena ripetere. Non sono quattro app diverse, ma quattro angoli dello stesso posto.` (Inter Bold su `bacheca`, `mappa`, `calendario`, `enciclopedia`)
- Corpo 4: `In Communia si entra con il codice di qualcuno che c’è già. Così il cerchio resta fatto di vicini, non di sconosciuti. Quando ti senti pronto, puoi invitare qualcuno con un link tutto tuo. Non è da far girare a caso: si sceglie persona per persona, come quando fai il nome di qualcuno di cui ti fidi.`
- Primario passi 1–3: `Avanti`
- Primario passo 4, primo ingresso: `Entra in comunità`
- Primario passo 4, rilettura: `Torna al profilo`
- Link, sempre: `Salta`
- Profilo: `Rivedi l’introduzione` accanto a `Invita una persona`
- Puntini, per chi usa uno screen reader: `Passo 1 di 4` · `Passo 2 di 4` · `Passo 3 di 4` · `Passo 4 di 4`

## Token

Già nella collezione Figma `Communia` e nel sistema visivo (Carta e collina). Nessun colore nuovo. I token colore nel codice sono già quelli della collezione (`linen` #F4EFE2, `paper` #FFFEF6, `forest` #1F6B32 e gli altri). Il file resta la fonte. Nel mock si usano le variabili della collezione, quando il nodo le ha già.

| Token | Uso qui |
| --- | --- |
| `linen` | Fondo del telefono e dell’intero desktop |
| `leafInk` | Titolo di passo (`DisplayTitle`), `Salta` (`Type/Label`), link `Rivedi l’introduzione`, wordmark in `Logo/Esteso` |
| `leafText` | Corpo (`Type/Body`) |
| `forest` | Bottone primario e puntino del passo attivo |
| `mist` | Puntini non attivi |
| `goldenrod` | Solo il pin in `Illu/Intro/Luoghi` |

Bianco sul primario, come i bottoni già nel file. `bark` non serve su queste quattro schermate: non c’è una meta di luogo. Resta il token del corpo alternativo, non un colore da introdurre.

Tipografia di interfaccia: Inter nel file (in prodotto `system-ui`). Titolo di passo: Inter Semi Bold 28 / leading 34 (`DisplayTitle`). Corpo: `Type/Body` 16, leading ~24, `leafText`. `Salta`: `Type/Label` 16 Semi Bold. Primario: `Type/Button` 16 Semi Bold. Il wordmark resta PT Serif `Type/Display` 28 dentro `Logo/Esteso` (pittogramma 36 + gap 8), e non si riscrive a mano.

Illustrazioni: solo `#7CB342` e `#2E7D32`, in gradient come il pittogramma. Eccezione unica: il pin dei luoghi, `#DAA520`.

## Segno «già vista»

Sta sulla persona, su questo dispositivo. Non viaggia come regola di comunità e non è un caso d’uso oltre questo segno. L’orchestratore assegna il dato dopo: il design non sceglie la colonna né lo store.

Si scrive quando, al primo ingresso, la persona tocca `Salta` o `Entra in comunità`. Non si scrive con `Avanti`. Non si cancella con `Rivedi l’introduzione`.

## Prototipo nel file

Sulla pagina `Schermate`, solo i quattro telefoni, senza toccare la pagina `Prototipo`:

- `Avanti` della 1 apre la 2, della 2 apre la 3, della 3 apre la 4.
- `Salta` delle schermate 1, 2 e 3, nel file, apre la 4: così il filo resta nella sezione e non si agganciano frame di altre sezioni.
- `Salta` e `Entra in comunità` sulla 4 non hanno una destinazione nel file. Nel prodotto escono dal flusso (bacheca, o profilo se si sta rivedendo).

Quel collegamento di `Salta` verso la 4 è solo il prototipo del file. Nel prodotto `Salta` esce, non atterra sull’ultima schermata.

## File Figma

Pagina `Schermate` (`0:1`). Sezione `10 · Introduzione`, a destra del contenuto già presente.

Nomi dei frame nel file (storici) e titolo a schermo:

| # | Titolo a schermo | Telefono 390×844 | Desktop 1280×800 |
| --- | --- | --- | --- |
| 1 | Casa | Lo spirito / mobile 390×844 | Lo spirito / desktop 1280×800 |
| 2 | Dono | Gli scambi / mobile 390×844 | Gli scambi / desktop 1280×800 |
| 3 | Ritrovo | I luoghi / mobile 390×844 | I luoghi / desktop 1280×800 |
| 4 | Fiducia | Il cerchio / mobile 390×844 | Il cerchio / desktop 1280×800 |

Illustrazioni, componenti locali, famiglia del pittogramma `Logo/Communia` (`5:1713`):

| Componente | Ruolo |
| --- | --- |
| `Illu/Intro/Spirito` | Cuore-braccia aperto e collina |
| `Illu/Intro/Scambi` | Due mani e un vasetto |
| `Illu/Intro/Luoghi` | Bacheca, pin, calendario, libro |
| `Illu/Intro/Cerchio` | Due mani che si stringono |

### Nodi

Sezione `10 · Introduzione` `2061:2103`, pagina `Schermate`, a destra del contenuto già presente (x 7240, y 400). I frame e i master già nel file non sono stati spostati: porta, onboarding, bacheca, profilo, le altre sezioni, `Logo/Communia`, `Logo/Esteso`, `Button/Primary`. La pagina `Prototipo` non è stata toccata. Lettura del 6 dicembre 2026: canvas non modificato.

| Nodo | id |
| --- | --- |
| `10 · Introduzione` | `2061:2103` |
| `Illu/Intro/Spirito` | `2063:2103` |
| `Illu/Intro/Scambi` | `2063:2104` |
| `Illu/Intro/Luoghi` | `2063:2105` |
| `Illu/Intro/Cerchio` | `2063:2106` |
| `Intro/Passi` | `2063:2127` |
| Lo spirito / mobile 390×844 | `2063:2128` |
| Gli scambi / mobile 390×844 | `2063:2198` |
| I luoghi / mobile 390×844 | `2063:2268` |
| Il cerchio / mobile 390×844 | `2063:2360` |
| Lo spirito / desktop 1280×800 | `2063:2163` |
| Gli scambi / desktop 1280×800 | `2063:2233` |
| I luoghi / desktop 1280×800 | `2063:2314` |
| Il cerchio / desktop 1280×800 | `2063:2400` |

Sul telefono, `Avanti` va 1 → 2 → 3 → 4. `Salta` delle prime tre apre la 4. Sulla 4, `Salta` e `Entra in comunità` non hanno destinazione nel file.

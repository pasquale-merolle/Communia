# Communia: introduzione al primo ingresso

Data: 4 dicembre 2026  
Stato: **approvata dalla persona** il 4 dicembre 2026. Titolo della seconda schermata: `Gli scambi`. Ogni schermata ha un’illustrazione nello stile del logo verde (pittogramma cuore-braccia).

Non sostituisce il sistema visivo né la navigazione. Li usa, e non li ridisegna. Indice: [`README.md`](README.md).

File Figma della persona (copia editabile, lo stesso già in uso): [Communia — sistema visivo (Copy)](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-)  
`fileKey`: `MAiPWb7RDOpLfy7fiCC0ui` · pagina `Schermate` `0:1`

Il mock non sostituisce questa spec. Gli id dei frame nuovi stanno in fondo.

## Intent

Chi entra la prima volta legge, in quattro schermate, che cos’è Communia da queste parti: lo spirito, gli scambi in ore, i quattro luoghi, il cerchio su invito. Poi va in bacheca. Chi è già passato non la rivede all’ingresso. Dal profilo si può riaprire, e alla fine si torna al profilo.

## Perché

La porta dice solo che si entra con un invito. Non dice che il saldo è in ore, né che bacheca, mappa, calendario ed enciclopedia sono i quattro posti della comunità. Un carosello fotografico non è il tono: le illustrazioni sono della stessa famiglia del pittogramma verde, senza una seconda parola «Communia».

## Non cambia

- La porta `/`: stessi testi, stesso pannello, stesso hero. Niente introduzione sopra la porta.
- `/onboarding`: resta il modulo dell’invito (nome, luogo, due righe). Non diventa questo flusso.
- Tab, sidebar, `userMenuButton`, hero fotografico, foto del profilo, riga `Scambi conclusi`. Su queste quattro schermate non compaiono.
- Rotte già nominate nel sistema visivo e nella navigazione. Si aggiunge solo `/introduzione`.
- Casi d’uso: entrare, invitare, pubblicare, scrivere, segnare uno scambio concluso, reputazione, ore. Il segno «già vista» non è un caso d’uso nuovo: è un segno sulla persona. L’orchestratore assegna dove sta il dato, dopo.
- Palette. Token già definiti. `goldenrod` solo sul pin dell’illustrazione dei luoghi, se c’è. Non su bottoni, link o puntini.
- I frame già nel file (porta, onboarding, bacheca, profilo, prototipo e il resto). Non si spostano, non si ridisegnano, non si rinominano. La pagina `Prototipo` non si tocca.

## Rotta e quando si apre

Rotta nuova: `/introduzione`. Senza tab e senza menu, come la porta.

| Stato | Quando | Dove si arriva |
| --- | --- | --- |
| Prima volta | La persona è dentro e il segno manca. Succede prima della bacheca, anche a chi entra adesso e a chi era già dentro prima di questa schermata. | `/introduzione`, schermata 1 |
| Già vista | L’ingresso successivo, segno presente. | Bacheca. Il flusso non si apre. |
| Rilettura | Dal profilo, `Rivedi l’introduzione`. Il segno non si cancella. | `/introduzione`, schermata 1. Alla fine si torna al profilo, non in bacheca. |

La schermata della porta non cambia. Cambia solo l’atterraggio interno: se il segno manca, la prima meta è `/introduzione` e non `/bacheca`.

Finché non si sa se il segno c’è, non si mostra il flusso a chi l’ha già visto: niente lampo dell’introduzione e poi la bacheca.

`Salta` (su tutte e quattro) e il primario dell’ultima schermata segnano l’introduzione come vista, solo se il segno mancava. In rilettura il segno resta com’è.

- Prima volta: `Salta` e `Entra in comunità` vanno in bacheca.
- Rilettura: `Salta` e `Torna al profilo` vanno al profilo.

`Avanti` non segna il flusso come visto. Porta solo alla schermata successiva.

Non ci sono stati di vuoto, errore o invito su queste schermate. L’invito resta sulla porta e su `/onboarding`.

## Profilo

Insieme a `Invita una persona`, un link: `Rivedi l’introduzione`. Stesso trattamento del link invito (testo `leafInk`). Non si rimette il link `Enciclopedia`: quella resta una tab, come nella spec di navigazione.

In rilettura il primario dell’ultima schermata è `Torna al profilo`. All’ingresso è `Entra in comunità`. Le illustrazioni e i testi delle quattro schermate non cambiano.

## Schermate

Quattro passi, stesso telaio. Telefono `390×844`. Desktop `1280×800`: fondo `linen` a tutto schermo, colonna centrata circa 440px, stesso contenuto del telefono. Niente tab bar, niente `userMenuButton`, niente hero fotografico, niente sidebar.

Ordine, dall’alto, con respiro (padding orizzontale 24 sul telefono, 28 nella colonna desktop):

1. `Logo/Esteso` una volta, in alto a sinistra della colonna. Pittogramma + «Communia». Niente slogan sotto: lo slogan è il lead della prima schermata, non una seconda riga del marchio.
2. Illustrazione, centrata, sfondo trasparente, circa 220px di altezza sul telefono (un po’ più aria sul desktop, stessa figura). Non è un secondo marchio: la parola Communia non sta nell’immagine.
3. Quattro puntini, centrati sotto l’illustrazione. Quello del passo attivo è `forest`. Gli altri sono `mist`. Diametro 8, distanza 8. Non sono dorati.
4. Titolo in `leafInk`.
5. Lead, poi corpo, entrambi in `leafText`.
6. In fondo, il primario e sotto il link `Salta`, sempre visibile.

Il primario è l’istanza di `Button/Primary` già nel file: fondo `forest`, testo bianco, raggio pieno, larghezza della colonna. `Salta` è un link testuale `leafInk`, sottolineato, non un secondo bottone e non è `goldenrod`.

Sul telefono il blocco titolo–azioni sta nella metà bassa, con il primario ancorato in basso sopra l’area sicura (circa 24px). Sul desktop la colonna è centrata in verticale se avanza spazio, senza una card e senza un telefono disegnato dentro il frame.

Accessibilità: i puntini si leggono `Passo 1 di 4`, `Passo 2 di 4`, `Passo 3 di 4`, `Passo 4 di 4`. L’illustrazione è decorativa. Il marchio si legge una volta.

Il mock Figma mostra le etichette del primo ingresso. La rilettura cambia solo la destinazione di `Salta` e, sull’ultima schermata, la scritta del primario.

### 1 · Lo spirito

- Titolo: `Lo spirito`
- Lead: `Da queste parti ci si dà una mano.`
- Corpo: `Communia nasce intorno a Ca Bortolani, in Valsamoggia. Non è un negozio né un social: è uno spazio per i vicini che si conoscono, o che vogliono conoscersi piano piano. Si offre quello che avanza, si chiede quando serve, senza mettere un prezzo su ogni favore. L’idea è restare vicini anche quando non si passa ogni giorno davanti alla stessa porta.`
- Primario: `Avanti`
- Link: `Salta`
- Puntino 1 acceso
- Illustrazione: due braccia che formano un cuore aperto, la stessa costruzione del pittogramma `Logo/Communia`, più grande, con una curva morbida di collina sotto. Gradient `#7CB342` → `#2E7D32`. Vettore piatto, forme organiche arrotondate. Niente testo, niente foto, niente volti.

### 2 · Gli scambi

- Titolo: `Gli scambi`
- Lead: `Si passa di mano in mano.`
- Corpo: `In Communia uno scambio è quando qualcosa passa davvero: un cesto di verdure, un’ora in orto, un passaggio in macchina, un aiuto in casa. Per tenerne traccia usiamo le ore: dare tempo alla comunità fa salire il saldo, riceverlo lo fa scendere. Non è un debito in denaro e non è una multa — è un modo per ricordare chi ha dato una mano e chi l’ha ricevuta. Scrivere in chat non conta come scambio finché non avete messo qualcosa in comune.`
- Primario: `Avanti`
- Link: `Salta`
- Puntino 2 acceso
- Illustrazione: due mani che si passano un vasetto grande, ben leggibile. Stessi due verdi. Niente testo.

### 3 · I luoghi

- Titolo: `I luoghi`
- Lead: `Quattro posti, una comunità.`
- Corpo: `La bacheca è dove si chiede e si offre: annunci chiari, senza rumore. La mappa mostra chi abita da queste parti e dove, se lo vuoi, ti trovi — non serve segnare la porta di casa. Il calendario raccoglie incontri, mercatini e giornate in comune. L’enciclopedia tiene quello che si impara insieme: una ricetta, un nome di pianta, un gesto che vale la pena ripetere. Non sono quattro app diverse: sono gli angoli della stessa comunità.`
- Primario: `Avanti`
- Link: `Salta`
- Puntino 3 acceso
- Illustrazione: quattro segni piccoli e rotondi in grappolo — una bacheca, un pin, una pagina di calendario, un libro aperto. Stessi verdi. Solo il pin può essere `goldenrod` (`#DAA520`).

### 4 · Il cerchio

- Titolo: `Il cerchio`
- Lead: `Sei dentro perché qualcuno ti ha invitato.`
- Corpo: `Non c’è un’iscrizione aperta. Ogni persona entra con un codice di chi è già dentro: così il cerchio resta vicino, non anonimo. Quando ti senti pronto, puoi invitare a tua volta un vicino con un link tuo. Non è un numero da diffondere: è una scelta, persona per persona, come quando passi il nome di qualcuno di cui ti fidi.`
- Primario, primo ingresso: `Entra in comunità`
- Primario, rilettura: `Torna al profilo`
- Link: `Salta` (primo ingresso → bacheca; rilettura → profilo)
- Puntino 4 acceso
- Illustrazione: due mani che si stringono. Stessi verdi. Niente testo, niente volti, niente parola Communia.

## Testi

Pronti da mettere in interfaccia. Nessun altro testo su queste schermate.

- Titoli: `Lo spirito` · `Gli scambi` · `I luoghi` · `Il cerchio`
- Lead 1: `Da queste parti ci si dà una mano.`
- Corpo 1: `Communia nasce intorno a Ca Bortolani, in Valsamoggia. Non è un negozio né un social: è uno spazio per i vicini che si conoscono, o che vogliono conoscersi piano piano. Si offre quello che avanza, si chiede quando serve, senza mettere un prezzo su ogni favore. L’idea è restare vicini anche quando non si passa ogni giorno davanti alla stessa porta.`
- Lead 2: `Si passa di mano in mano.`
- Corpo 2: `In Communia uno scambio è quando qualcosa passa davvero: un cesto di verdure, un’ora in orto, un passaggio in macchina, un aiuto in casa. Per tenerne traccia usiamo le ore: dare tempo alla comunità fa salire il saldo, riceverlo lo fa scendere. Non è un debito in denaro e non è una multa — è un modo per ricordare chi ha dato una mano e chi l’ha ricevuta. Scrivere in chat non conta come scambio finché non avete messo qualcosa in comune.`
- Lead 3: `Quattro posti, una comunità.`
- Corpo 3: `La bacheca è dove si chiede e si offre: annunci chiari, senza rumore. La mappa mostra chi abita da queste parti e dove, se lo vuoi, ti trovi — non serve segnare la porta di casa. Il calendario raccoglie incontri, mercatini e giornate in comune. L’enciclopedia tiene quello che si impara insieme: una ricetta, un nome di pianta, un gesto che vale la pena ripetere. Non sono quattro app diverse: sono gli angoli della stessa comunità.`
- Lead 4: `Sei dentro perché qualcuno ti ha invitato.`
- Corpo 4: `Non c’è un’iscrizione aperta. Ogni persona entra con un codice di chi è già dentro: così il cerchio resta vicino, non anonimo. Quando ti senti pronto, puoi invitare a tua volta un vicino con un link tuo. Non è un numero da diffondere: è una scelta, persona per persona, come quando passi il nome di qualcuno di cui ti fidi.`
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
| `leafInk` | Titoli, link `Salta`, link `Rivedi l’introduzione`. Il wordmark resta dentro `Logo/Esteso` |
| `leafText` | Lead e corpo |
| `forest` | Bottone primario e puntino del passo attivo |
| `mist` | Puntini non attivi |
| `goldenrod` | Solo il pin nell’illustrazione dei luoghi |

Bianco sul primario, come i bottoni già nel file. `bark` non serve su queste quattro schermate: non c’è una meta di luogo. Resta il token del corpo alternativo, non un colore da introdurre.

Tipografia di interfaccia: Inter nel file (in prodotto `system-ui`). Titolo 28, semi bold, `leafInk`. Lead 18. Corpo 16, interlinea comoda. Il wordmark resta PT Serif dentro `Logo/Esteso`, e non si riscrive a mano.

Illustrazioni: solo `#7CB342` e `#2E7D32`, in gradient come il pittogramma. Eccezione unica: il pin dei luoghi, `#DAA520`.

## Segno «già vista»

Sta sulla persona, su questo dispositivo. Non viaggia come regola di comunità e non è un caso d’uso oltre questo segno. L’orchestratore assegna il dato dopo: il design non sceglie la colonna né lo store.

Si scrive quando, al primo ingresso, la persona tocca `Salta` o `Entra in comunità`. Non si scrive con `Avanti`. Non si cancella con `Rivedi l’introduzione`.

## Prototipo nel file

Sulla pagina `Schermate`, solo i quattro telefoni nuovi, senza toccare la pagina `Prototipo`:

- `Avanti` della 1 apre la 2, della 2 apre la 3, della 3 apre la 4.
- `Salta` delle schermate 1, 2 e 3, nel file, apre la 4: così il filo resta nella sezione e non si agganciano frame di altre sezioni.
- `Salta` e `Entra in comunità` sulla 4 non hanno una destinazione nel file. Nel prodotto escono dal flusso (bacheca, o profilo se si sta rivedendo).

Quel collegamento di `Salta` verso la 4 è solo il prototipo del file. Nel prodotto `Salta` esce, non atterra sull’ultima schermata.

## File Figma

Pagina `Schermate` (`0:1`). Sezione nuova `10 · Introduzione`, a destra del contenuto già presente, non sopra i frame esistenti.

Coppie, nell’ordine dello spirito, degli scambi, dei luoghi, del cerchio:

| # | Telefono 390×844 | Desktop 1280×800 |
| --- | --- | --- |
| 1 | Lo spirito / mobile 390×844 | Lo spirito / desktop 1280×800 |
| 2 | Gli scambi / mobile 390×844 | Gli scambi / desktop 1280×800 |
| 3 | I luoghi / mobile 390×844 | I luoghi / desktop 1280×800 |
| 4 | Il cerchio / mobile 390×844 | Il cerchio / desktop 1280×800 |

Illustrazioni, componenti locali, famiglia del pittogramma `Logo/Communia` (`5:1713`):

| Componente | Ruolo |
| --- | --- |
| `Illu/Intro/Spirito` | Cuore-braccia aperto e collina |
| `Illu/Intro/Scambi` | Due mani e un vasetto |
| `Illu/Intro/Luoghi` | Bacheca, pin, calendario, libro |
| `Illu/Intro/Cerchio` | Due mani che si stringono |

### Nodi

Sezione `10 · Introduzione` `2061:2103`, pagina `Schermate`, a destra del contenuto già presente (x 7240, y 400). I frame e i master già nel file non sono stati spostati: porta, onboarding, bacheca, profilo, le altre sezioni, `Logo/Communia`, `Logo/Esteso`, `Button/Primary`. La pagina `Prototipo` non è stata toccata.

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

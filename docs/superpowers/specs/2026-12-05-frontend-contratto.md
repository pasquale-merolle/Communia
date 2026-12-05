# Communia: contratto frontend

Data: 5 dicembre 2026  
Stato: ciò che il client Expo implementa.

Il file Figma è l’unica fonte visiva. Questa spec è la lettura di ciò che il client implementa. Se dissente dal file, si aggiorna. Le altre spec leggono lo stesso file: non si copiano qui token, testi lunghi né l’inventario dei pezzi.

- Pezzi, `Type/*`, cartelle, mapping: [`2026-12-05-atomic-design.md`](2026-12-05-atomic-design.md)
- Foto, testi di schermata, breakpoint: [`2026-12-03-visual-system-design.md`](2026-12-03-visual-system-design.md)
- Tab, menu, riga Scambi: [`2026-12-04-navigazione-menu-design.md`](2026-12-04-navigazione-menu-design.md)
- Quattro passi: [`2026-12-04-introduzione-design.md`](2026-12-04-introduzione-design.md)

Fonte: [Communia — sistema visivo (Copy)](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-) (`fileKey` `MAiPWb7RDOpLfy7fiCC0ui`, pagina `Schermate` `0:1`). Non usare `xTQ2z037njprYxEGbSCOrU`.

## Intent

Implementare nel client Expo ciò che il file Figma mostra. Stile **Carta e collina**.

Atomic Design: le pagine stanno in `app/`. I pezzi stanno in `src/ui/atoms/`, `src/ui/molecules/`, `src/ui/organisms/`, `src/ui/templates/`.

## Pagine

Sezioni lette sulla pagina `Schermate`. Ogni rotta sotto è una coppia mobile 390×844 e desktop 1280×800, salvo la 404. Stati disegnati sullo stesso telaio (porta senza codice, porta codice errato, bacheca vuota, menu aperto, profilo con foto) non sono rotte nuove.

| Pagina Figma | Rotta | Template | Incluso |
| --- | --- | --- | --- |
| `Pagine · 01 Ingresso` `2014:1964` | `/` | `GuestTemplate` | sì |
| | `/onboarding` | `GuestTemplate` | sì |
| `Pagine · 02 Bacheca` `2014:1967` | `/bacheca` | `AppTemplate` | sì |
| | `/annuncio/[id]` | `AppTemplate` | sì |
| | `/nuovo` | `AppTemplate` | sì |
| `Pagine · 03 Mappa` `2014:1970` | `/mappa` | `AppTemplate` | sì |
| `Pagine · 04 Calendario` `2014:1976` | `/calendario` | `AppTemplate` | sì |
| | `/evento-nuovo` | `AppTemplate` | sì |
| `Pagine · 05 Enciclopedia` `2014:1988` | `/enciclopedia` | `AppTemplate` | sì |
| | `/enciclopedia/[id]` | `AppTemplate` | sì |
| `Pagine · 06 Profilo` `2014:1979` | `/profilo` | `AppTemplate` | sì |
| | `/invita` | `AppTemplate` | sì |
| `Pagine · 07 Avvisi` `2014:1982` | `/avvisi` | `AppTemplate` | sì |
| `Pagine · 08 Messaggi` `2014:1973` | `/chat` | `AppTemplate` | sì |
| | `/chat/[id]` | `AppTemplate` | sì |
| `Pagine · 09 Scambi` `2014:1985` | `/scambio-concluso` | `AppTemplate` | sì |
| | `/concludi` | `AppTemplate` | sì |
| `Pagine · 10 Introduzione` `2061:2103` | `/introduzione` | introduzione | sì |
| — | `+not-found` | `GuestTemplate` fuori, `AppTemplate` dentro | sì |

`/introduzione` è nel file (`Pagine · 10`): quattro schermate, testi e illustrazioni della spec introduzione (Scambi: due mani e un vasetto; Cerchio: due mani che si stringono). Telaio proprio: niente tab, niente menu, niente hero fotografico. Non è `GuestTemplate` né `AppTemplate`. Il segno che l’introduzione è già stata vista appartiene alla sessione. Non è una schermata nuova. Se il segno manca, la prima meta interna è questa rotta.

`/evento-nuovo` è nel file, pagina Calendario: `Nuovo evento / mobile 390×844` `3:1206` e `Nuovo evento / desktop 1280×800` `3:1242`. Entra in questa implementazione. Tab accesa: Calendario.

Le schermate dell’enciclopedia restano elenco e voce del file (`3:1676` / `3:1627`, `3:1752` / `3:1709`). È conoscenza condivisa della comunità.

Il flusso di ingresso è porta, codice, onboarding. Il corpo della porta tiene la frase del file: `Non c’è un’iscrizione aperta né un profilo di prova. Se abiti da queste parti, chiedi un codice a chi è già dentro.` Non c’è un bottone «Apri il profilo di prova».

## Foto del profilo

Le azioni della spec di navigazione sono in questa implementazione: `Scegli una foto`, `Cambia foto`, `Togli la foto`, iniziale se la foto manca, `Salvataggio…`, errore `Non siamo riusciti a salvare la foto. Riprova.` La scelta del file è il foglio di sistema, come già scritto lì.

Nel file il volto sta in due posti, sui telai `Profilo con foto`:

| Telaio | id | Che cosa si vede |
| --- | --- | --- |
| `Profilo con foto / mobile 390×844` | `2030:2013` | Disco `Chrome/Avatar` `Face=Foto` `2024:2004` (72px) e disco del menu (32px) con la stessa immagine. Sotto: `Cambia foto`, `Togli la foto`. |
| `Profilo con foto / desktop 1280×800` | `2030:2036` | Come sopra. |

Senza foto, `Profilo / mobile` `3:1360` e `Profilo / desktop` `3:1301`: `Chrome/Avatar` `Face=Iniziale` `2024:2001`, iniziale `P`, azione `Scegli una foto`. Il disco del menu su questi telai è la stessa iniziale.

La sorgente del ritratto in `A · Atomi` è `Foto/Vicino` `2021:1964`.

Sui telai di chat, bacheca e mappa il file mostra altro:

- Chat (`ChatRow` `1:74`): riquadro `cardEarth` e iniziale (`M`, `L`, `E` sulla lista mobile). Il disco del menu è l’iniziale.
- Bacheca: foto di paesaggio sulle card, pin di luogo. Il disco del menu è l’iniziale. I telai `Menu aperto` (`2030:1951`, `2030:1987`) aprono il menu su quel disco.
- Mappa: pin di luogo sulla carta. Il disco del menu è l’iniziale.

## Regole

- Comporre con i pezzi della spec atomic. Una pagina non ricopia i `className` di un pezzo: usa il pezzo.
- `Type/*` come in atomic. Inter in UI. PT Serif solo sul wordmark.
- `lg` = 1024. Sotto, tab. Da 1024, sidebar.
- Niente `PhoneFrame`. Il corpo della porta tiene la frase del file sul profilo di prova. Non c’è un bottone per aprirne uno.
- `goldenrod` solo su pin, disco e badge.
- Un marchio per schermata.
- Hero dal ciclo foto della spec visiva.

## Stati

Testi già scritti nelle spec citate. Non si ripetono qui.

| Famiglia | Dove | Testo |
| --- | --- | --- |
| Invito | `/`, `/onboarding` | spec visiva, Porta e Onboarding |
| Vuoto | `/bacheca` (board e filtri), `/chat`, `/avvisi`, riga Scambi con n = 0, elenco personale su `/profilo` | spec visiva e navigazione |
| Errore | banner di rete, nota sulla porta, salvataggio foto, `+not-found` | spec visiva e navigazione |
| Introduzione | prima volta, già vista, rilettura | spec introduzione. Su queste schermate non ci sono vuoto, errore o invito |

## Fuori dal frontend

Schema, store, policy, API. Il dato lo descrive la spec backend. Questo contratto non nomina tabelle né payload.

## Code Connect

Piano Figma **Starter**. Non scrivere `.figma.ts`. Il mapping sta nella spec atomic.

## Per la skill frontend

- Leggi prima questo contratto. Il file Figma (`MAiPWb7RDOpLfy7fiCC0ui`, pagina `Schermate`) è l’unica fonte visiva. Questa spec e le altre sono la lettura del file: se dissentono, si aggiornano. Pezzi e `Type/*`: spec atomic. Foto di paesaggio e testi: spec visiva. Tab, menu, riga Scambi e azioni della foto del profilo: spec navigazione. Quelle azioni (`Scegli una foto`, `Cambia foto`, `Togli la foto`, iniziale se manca) sono in questa implementazione. Il volto nel file sta sul disco del profilo e sul disco del menu dei telai `Profilo con foto`. `/introduzione`: spec introduzione, ed è in questo contratto. Il segno di sessione non è una schermata.
- Pagine in `app/`, pezzi in `src/ui/atoms|molecules|organisms|templates/`. Istanze dei pezzi, non copie di className. `lg` 1024. Niente `PhoneFrame`. Il corpo della porta tiene la frase del file. `goldenrod` solo pin, disco e badge. Un marchio per schermata. Hero dal ciclo foto.
- Incluso: `/`, `/onboarding`, `/bacheca`, `/annuncio/[id]`, `/nuovo`, `/mappa`, `/calendario`, `/evento-nuovo`, `/enciclopedia`, `/enciclopedia/[id]`, `/profilo`, `/invita`, `/avvisi`, `/chat`, `/chat/[id]`, `/scambio-concluso`, `/concludi`, `+not-found`, `/introduzione`, e la foto del profilo come nei telai del file.
- Code Connect: piano Starter, non scrivere `.figma.ts`; mapping nella spec atomic. Schema, store, policy e API restano fuori: il dato lo descrive la spec backend.

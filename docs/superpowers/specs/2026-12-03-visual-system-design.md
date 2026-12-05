# Communia: sistema visivo

Data: 3 dicembre 2026  
Aggiornato: 5 dicembre 2026  
Stato: contratto di ciò che è nel file Figma. Stile **Carta e collina**.  
Chrome, menu, marchio sull’hero e scambi conclusi: [`2026-12-04-navigazione-menu-design.md`](2026-12-04-navigazione-menu-design.md). Come si spezzano i pezzi per il codice Expo (atomi → pagine): [`2026-12-05-atomic-design.md`](2026-12-05-atomic-design.md). Indice: [`README.md`](README.md).

Il file Figma è l’unica fonte visiva. Questa spec è una lettura del file. Se dissente, si aggiorna.

**Carta e collina** è il telaio di prodotto: foto Savigno / Valsamoggia a fascia, contenuto su `paper`, bosco sui bottoni, Inter in UI e PT Serif sul wordmark, tab sul telefono e sidebar sul tavolo. Pezzi e tipo: spec atomic. Navigazione: spec navigazione. Organic Biophilic è solo il nome storico del prototipo. La collezione variabili resta **`Communia`**. I token colore nel codice sono allineati a quella fonte.

## Mock Figma

File della persona, lo stesso della spec di navigazione:

[Communia — sistema visivo (Copy)](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-)

`fileKey`: `MAiPWb7RDOpLfy7fiCC0ui`

Gli id dei master qui sotto sono nel file corrente (`MAiPWb7RDOpLfy7fiCC0ui`, pagina `Schermate` `0:1`). Menu, `Logo White`, avatar e stati aperti sono nella spec di navigazione, sullo stesso file. Non usare `xTQ2z037njprYxEGbSCOrU`.

| Master | nodeId |
| --- | --- |
| `Logo/Communia` | `5:1713` |
| `Logo/Esteso` | `29:1476` |
| `Hero/Mobile` | `29:1486` (`State=Expanded` `29:1487`, `Collapsed` `29:1502`, `FullBleed` `29:1517`) |
| `Hero/Desktop` | `29:1532` (`Expanded` `29:1533`, `Collapsed` `29:1538`, `FullBleed` `29:1543`) |
| `NoticeCard` | `1:65` (istanze `1:154` mobile, `1:264` desktop) |
| `Illu/Colline` / `Orto` / `Vicini` | `5:1714` / `5:1715` / `5:1716` |
| `Illu/Savigno3` / `Illu/Savigno4` | `29:1474` / `29:1475` |
| Prototype Bacheca | `1:127` scroll 0 → `29:2322` scroll in basso |

Ogni schermata di prodotto è in **coppia**: mobile **390×844** (tab in basso) e desktop **1280×800** (sidebar). Layer editabili; componenti `Logo/Communia`, `Logo/Esteso`, `Logo White`, `Hero/Mobile`, `Hero/Desktop`, `Chrome/TabBar`, `Chrome/Sidebar`, `Chrome/HeaderPaper`, `NoticeCard`, `ChatRow`, `Field`, `ListRow`, `Chip`, `Button/*`. Il disco `userMenuButton` e l’avatar stanno nella spec di navigazione. `Chrome/MenuButton` e `Chrome/AccountMenu` non ci sono. Non screenshot appiattiti, niente frame «Generated Image» sopra le schermate.

### Frame (17 coppie obbligatorie)

| # | Rotta | Mobile | Desktop |
| --- | --- | --- | --- |
| 1 | `/` Porta | Porta / mobile 390×844 | Porta / desktop 1280×800 |
| 2 | `/onboarding` | Onboarding / mobile 390×844 | Onboarding / desktop 1280×800 |
| 3 | `/bacheca` | Bacheca / mobile 390×844 · scroll 0 (`1:127`) + scroll in basso (`29:2322`) | Bacheca / desktop 1280×800 |
| 4 | `/annuncio/[id]` | Dettaglio annuncio / mobile 390×844 | Dettaglio annuncio / desktop 1280×800 |
| 5 | `/nuovo` | Nuovo annuncio / mobile 390×844 | Nuovo annuncio / desktop 1280×800 |
| 6 | `/mappa` | Mappa / mobile 390×844 | Mappa / desktop 1280×800 |
| 7 | `/chat` | Lista messaggi / mobile 390×844 | Lista messaggi / desktop 1280×800 |
| 8 | `/chat/[id]` | Thread / mobile 390×844 | Thread / desktop 1280×800 (lista \| thread) |
| 9 | `/calendario` | Calendario / mobile 390×844 | Calendario / desktop 1280×800 |
| 10 | `/evento-nuovo` | Nuovo evento / mobile 390×844 | Nuovo evento / desktop 1280×800 |
| 11 | `/profilo` | Profilo / mobile 390×844 | Profilo / desktop 1280×800 |
| 12 | `/invita` | Invita / mobile 390×844 | Invita / desktop 1280×800 |
| 13 | `/avvisi` | Avvisi / mobile 390×844 | Avvisi / desktop 1280×800 |
| 14 | `/scambio-concluso` | Scambi conclusi / mobile 390×844 | Scambi conclusi / desktop 1280×800 |
| 15 | `/enciclopedia` | Enciclopedia elenco / mobile 390×844 | Enciclopedia elenco / desktop 1280×800 |
| 16 | `/enciclopedia/[id]` | Enciclopedia voce / mobile 390×844 | Enciclopedia voce / desktop 1280×800 |
| 17 | `/concludi` | Concludi scambio / mobile 390×844 | Concludi scambio / desktop 1280×800 |

### Stati extra (stesso file)

- Porta senza codice — mobile e desktop
- Porta codice errato — mobile e desktop
- Bacheca vuota — mobile e desktop

Font nel file: wordmark **PT Serif** (Georgia non disponibile sull’account Figma usato). Corpo **Inter**. In prodotto: Georgia solo sul wordmark, `system-ui` su titoli e corpo.

**Slogan:** `Da queste parti ci si dà una mano.` Una riga, tono da vicini. Sta **sotto** `Logo/Esteso` sulla porta e in sidebar, **mai dentro** il componente logo. Non nel banner di stato.

### Logo

| Componente | Ruolo |
| --- | --- |
| `Logo/Communia` (pittogramma, master `5:1713`) | Cuore-braccia, **senza testo**. Gradient `#7CB342` → `#2E7D32`. Solo tab, icone, pin di identità piccolo. |
| `Logo/Esteso` (`29:1476`) | Pittogramma (`5:1713`) + parola «Communia» in **PT Serif**, fill `leafInk` su carta. Orizzontale, auto-layout, gap 8px. **Niente slogan.** Sta su `paper` (porta, onboarding, sidebar), non sulla foto. |
| `Logo White` | Stesso marchio in bianco, sull’hero del telefono. Id `2022:3589` nella spec di navigazione. |

**Dove sta il marchio (una sola volta per schermata).** Il disco `userMenuButton` non è un marchio: sta nella spec di navigazione.

- **Porta e onboarding:** `Logo/Esteso` nel pannello, su `paper`. L’hero è full-bleed, senza secondo marchio sull’immagine.
- **Telefono, dentro l’app:** sull’hero, `Logo White` a sinistra e il titolo della sezione. `Logo/Esteso` non sale sulla foto.
- **Desktop:** `Logo/Esteso` in cima alla sidebar. L’hero del main ha il titolo della sezione, non un secondo marchio.

Il pittogramma piccolo da solo resta per tab, icone e pin di identità. Mai due marchi sulla stessa schermata.

### Hero (tutte le schermate)

Master: `Hero/Mobile` `29:1486`, `Hero/Desktop` `29:1532`. Crop foto `FILL`. Proprietà `Photo` (instance swap Illu) e `Title`.

**`Hero/Mobile`** — larghezza 390.

| Variante | Altezza | Contenuto |
| --- | --- | --- |
| `State=Expanded` (`29:1487`) | 196 | Foto + scrim + `Logo White` + titolo sezione. Il disco sta a destra, nell’overlay. |
| `State=Collapsed` (`29:1502`) | 64 | Stessa riga, fascia bassa. |
| `State=FullBleed` (`29:1517`) | 844 | Solo foto + scrim; overlay spento. Il marchio sta nel pannello. Niente disco. |

**Porta / onboarding mobile e desktop:** `FullBleed` dietro al pannello, card invito intatta.

**`Hero/Desktop`** — larghezza del main (sidebar fissa a sinistra).

| Variante | Altezza | Contenuto |
| --- | --- | --- |
| `State=Expanded` (`29:1533`) | 200 | Foto sezione + titolo (niente secondo logo). Il disco sta a destra, nell’overlay. |
| `State=Collapsed` (`29:1538`) | 96 | Stessa foto, fascia bassa, stesso disco. |
| `State=FullBleed` (`29:1543`) | 1280×800 | Porta / onboarding desktop |

**Prototype collapse:** Bacheca mobile `1:127` (Expanded, scroll 0) ⇄ `29:2322` (Collapsed, scroll in basso). Trigger `ON_DRAG` (Figma non espone ON_SCROLL), azione Navigate + **Smart Animate 250ms** `EASE_IN_AND_OUT`. Layer omonimi (`Hero`, `Feed`, `Tab bar`). Le altre schermate mobile usano **Expanded** in testa. Niente keyframe motion.

Liste, chat e form restano su `paper` **sotto** l’hero: la foto non è wallpaper del contenuto.

### Foto (ciclo, crop FILL)

Cinque file in `assets/images/` (e già nel file Figma). Si **ruotano** così due sezioni vicine non hanno la stessa foto. Card annuncio usa sempre `Illu/Orto` (savigno2), indipendente dall’hero della pagina.

| Alias | File | Componenti fill |
| --- | --- | --- |
| Savigno | `valsamoggia_Savigno-1280x900.jpg` | `Illu/Colline` (`5:1714`) |
| savigno2 | `valsamoggia_savigno2-1280x900.jpg` | `Illu/Orto` (`5:1715`) |
| savigno3 | `valsamoggia_savigno3-1280x900.jpg` | `Illu/Savigno3` (`29:1474`) |
| savigno4 | `valsamoggia_savigno4-1280x900.jpg` | `Illu/Savigno4` (`29:1475`) |
| SAV_07 | `SAV_07-1280x900.jpg` | `Illu/Vicini` (`5:1716`) |

| Schermata (mobile = desktop stessa foto) | Hero |
| --- | --- |
| Porta, Porta senza codice, Porta codice errato | Savigno (full-bleed) |
| Onboarding | SAV_07 |
| Bacheca, Bacheca vuota | Savigno |
| Dettaglio annuncio | savigno2 |
| Nuovo annuncio | savigno3 |
| Mappa | savigno4 |
| Lista messaggi | SAV_07 |
| Thread | Savigno |
| Calendario | savigno2 |
| Nuovo evento | savigno3 |
| Profilo | savigno4 |
| Invita | SAV_07 |
| Avvisi | Savigno |
| Scambi conclusi | savigno2 |
| Enciclopedia elenco | savigno3 |
| Enciclopedia voce | savigno4 |
| Concludi scambio | SAV_07 |

Niente Getty, Unsplash, né vettori da cartolina.

### Card full-bleed

Master `NoticeCard` `1:65`: fascia `Photo` FILL, stroke della card **OUTSIDE**, raggio 20 solo in alto sulla foto. **Zero padding orizzontale** sulla fascia. Body padded 16. Istanze `1:154` / `1:264` seguono il master (`Illu/Orto` `5:1738`).

### Pattern presi (non un kit)

Non è stato copiato un file Community. Dai pattern di UI mobile/desktop, solo quattro mosse:

1. **Hero fotografico** in testa a **ogni** schermata (porta a tutta altezza; altre mobile/desktop a fascia Expanded/Collapsed).
2. **Card con foto a tutta larghezza** in testa e testo su carta.
3. **Tab bar in basso** sul telefono.
4. **Navigazione laterale + contenuto largo** sul desktop.

Nessun componente Material 3 / Simple Design System / kit ecommerce è stato istanziato. Token e componenti sono locali al file Communia.

---

## Intent

Far sentire Communia una comunità di collina che si usa sul telefono e sul tavolo. Lo stile è **Carta e collina**: **hero fotografico** (Valsamoggia / Savigno, foto diverse per sezione) in testa a ogni schermata; sotto, liste, chat e form su `paper`; sul desktop una barra a sinistra e un feed a due colonne. Marchio **esteso** (pittogramma + «Communia») una volta per vista. L’ingresso è **solo invito**. Identità carta, bosco e collina — non un modulo lino da 430px e non un restyling da vetrina.

## Perché

Il contratto visivo è il file Figma: Porta e Bacheca con hero, `paper`, Logo/Esteso, Logo White, tab e sidebar. Le voci del menu sono quelle della spec di navigazione. I pezzi (atomi, Type/*, istanze) stanno nella spec atomic.

## Goals

- Accoglienza chiara: luce, carta, hero fotografico in testa, testo su `paper`.
- Leggibilità ovunque ci sia testo lungo: chat, liste, campi su `paper`, contrasto bosco su carta.
- Chrome che **scala**: tab in basso < 1024px; sidebar + contenuto largo ≥ 1024px.
- Ingresso solo con codice/link di invito. Chi è dentro invita da `/invita`.
- Token della collezione Figma `Communia` (carta, bosco, terra). `goldenrod` su segni, pin e sul badge degli avvisi non letti.
- Testi italiani pronti. Stati: contenuto, vuoto, errore, caricamento, invito (niente prova).

## Non-goals

- Cambiare le rotte, il dominio, lo store, lo schema o le policy Supabase. Le voci di tab e di menu stanno nella spec di navigazione.
- Progettare l’API Hono, i payload o un auth provider nuovo.
- Dark mode, font scaricati obbligatori, libreria icone a pagamento.
- NativeWind 5 / Tailwind 4. Tornare a `StyleSheet`.
- Onboarding a carosello. Foto stock (Getty/Unsplash). Scaffoldare `apps/mobile` / `apps/api` in questo compito.

## Anti-goals

- Palette indigo / slate / grigi da kit ecommerce o Creative Tim.
- `goldenrod` su bottoni, tab, link o banner. Il numero sul badge degli avvisi è l’eccezione, ed è nella spec di navigazione.
- Due marchi (`Logo/Esteso` + wordmark o pittogramma) sulla stessa schermata.
- Foto Getty/Unsplash o frame Generated Image sopra le schermate.
- Wallpaper fotografico **dietro** liste/chat/form (l’hero è solo in testa, poi `paper`).
- Colonna unica 390–430px centrata anche a 1280px.
- Bottone «Apri il profilo di prova» o chip «Prova».
- Tab bar a pillola flottante. Sidebar che imita un admin SaaS scuro.
- Emoji al posto delle icone. Gradiente viola. Hero Expanded che spinge il primo contenuto sotto due pieghe sul telefono (Expanded resta ~180–220px, non un secondo schermo).

## Approaches

1. **Carta e collina** — due chrome, hero fotografico su ogni sezione, carta per il testo. È ciò che sta in Figma. Scelta.
2. Colonna lino / `PhoneFrame` / prova — storico. Non è il contratto.
3. Kit Community (negozio, delivery, chat clone) con colori Communia — scartato: porta un’altra identità.

---

## Token

Valori **attuali** della collezione Figma **`Communia`**, mode Light. Fonte unica del colore. `theme.ts` (mappa/pin) resta esadecimale; `goldenrod` è invariato.

| Token | Hex (attuale) | Uso |
| --- | --- | --- |
| `linen` | `#F4EFE2` | Campi e cerca su carta; canvas dove non c’è `paper` |
| `paper` | `#FFFEF6` | Liste, chat, form, tab, contenuto sotto l’hero |
| `forest` | `#1F6B32` | Azioni primarie (contrasto su `paper`) |
| `bark` | `#8B4513` | Meta, luogo, placeholder |
| `olive` | `#6B8E23` | Alone esterno, accento collina |
| `sky` | `#87CEEB` | Mappa (`skyWash` = stesso a 45%) |
| `goldenrod` | `#DAA520` | Solo segni, pin, disco luogo, badge avvisi non letti |
| `leafInk` | `#12351F` | Titoli |
| `leafText` | `#2A4A32` | Corpo |
| `mist` | `#E4DDD0` | Bordi e hairline (non slate) |
| `leafWash` | `#E6F0E4` | Tab/nav attiva, bolla mia, riga Scambi conclusi |
| `cardEarth` | `#F3E6D8` | Avatar, banca del tempo |
| `note` | `#F6E7B8` | Errori di form, non CTA |
| `sidebar` | `#F7F1E4` | Fondo nav desktop |

Ombra unica, bassa, verde (`forest` ~14%, y 4, blur 16). Raggi: card poster `rounded-3xl` (20–24), campi e chip `rounded-2xl` / pillola.

Tipografia: stili `Type/*` nella spec atomic (Inter UI, PT Serif solo wordmark). Button/Primary `forest`.

---

## Chrome

Le voci, il disco, il badge e la riga Scambi conclusi stanno nella spec di navigazione. Qui resta il telaio.

### Telefono (< 1024px)

```
[ Hero: Logo White · titolo · disco ]
[ contenuto a tutta larghezza su paper ]
[ Bacheca   Mappa   Calendario   Enciclopedia ]
```

- Tab **in basso**, a tutta larghezza, fondo `paper`, hairline `mist` sopra, safe area. Voce attiva: `leafWash` + `leafInk`. Non flottante.
- Quattro voci, in quest’ordine: Bacheca, Mappa, Calendario, Enciclopedia. Chat e Profilo non sono tab.
- Hero in testa a ogni frame dentro l’app. Istanza `Hero/Mobile` Expanded; allo scroll diventa Collapsed. Porta e onboarding: `FullBleed`, pannello sopra, niente tab e niente disco.
- `Chrome/HeaderPaper`: titolo vero della scheda (es. `Marmellata di fichi`, `Inserisci un annuncio`, `Segna lo scambio concluso`). Senza campanella. Il marchio sta nell’hero, non nell’header. Niente sottotitolo `Ca Bortolani` né lead in basso contrasto.
- Quale tab è accesa, comprese le schermate figlie e le rotte del menu, è la tabella della spec di navigazione.
- Niente `PhoneFrame` da 430px: sul telefono il canvas è il device.

### Desktop (≥ 1024px)

```
[ Sidebar 248                 |  Hero: titolo · disco a destra ]
[ Logo/Esteso + slogan sotto  |  contenuto largo su paper     ]
[ Bacheca Mappa Calendario    |  toolbar + chip               ]
[ Enciclopedia               |  feed 2 colonne               ]
[                             |                               ]
[ Invita un vicino            |                               ]
```

- Sidebar fissa, fondo `sidebar`, `Logo/Esteso` in cima, slogan sotto (fuori dal logo). Quattro voci, icona + etichetta, attiva `leafWash`. In fondo `Invita un vicino`, non è una tab. Il disco non sta in sidebar: sta sull’hero, in alto a destra.
- `Hero/Desktop` in testa al **main**, non sotto la sidebar e non duplicato a destra del logo.
- Contenuto usa la larghezza restante; feed bacheca **due colonne** da 1024px (una colonna sotto).
- Chat desktop: lista thread a sinistra del main (~320) + conversazione; hero sopra l’insieme lista|thread.
- Mappa, calendario, form: una colonna larga max ~720 nel main, sotto l’hero; non wallpaper dietro i campi.

### Foto: dove sì

| Superficie | Trattamento |
| --- | --- |
| Porta `/` | Savigno a tutta altezza, **scrim a tutto schermo**, pannello `paper` con `Logo/Esteso` |
| Ogni altra sezione mobile/desktop | `Hero/Mobile` o `Hero/Desktop`, foto dal ciclo, crop FILL |
| Card annuncio | `Illu/Orto` **full-bleed** in testa; in prodotto fascia tinta se l’annuncio non ha immagine |
| Liste, chat, form, mappa OSM | Sotto l’hero, su `paper` / OSM — non foto come fondo del contenuto |

---

## Schermate

### Porta `/` — solo invito

**Gerarchia**

1. Foto Savigno a schermo, scrim pieno (`Hero/Mobile` FullBleed / analogo desktop).
2. Pannello `paper` in basso (mobile) o centrato a colonna ~400px (desktop, foto comunque a fondo).
3. `Logo/Esteso` + pin dorato + luogo. Slogan sotto il logo, non dentro.
4. Titolo. Un corpo. Campo codice. Primario. Una riga su chi mette i primi codici.

**Stati**

| Stato | Vista |
| --- | --- |
| Caricamento | Foto + `Logo/Esteso`, niente campo |
| Contenuto | Pannello invito |
| Codice vuoto / «Ho un invito» senza query | Stesso pannello; se si conferma a vuoto, `note`: `Manca il codice. Chiedilo a chi è già dentro.` |
| Già dentro | Redirect `/bacheca` |
| Errore join futuro | `note` sotto il bottone, pannello resta |

**Testi**

- Titolo: `Questa comunità è su invito`
- Corpo: `Non c’è un’iscrizione aperta né un profilo di prova. Se abiti da queste parti, chiedi un codice a chi è già dentro.`
- Label: `Codice invito`
- Placeholder: `incolla o scrivi il codice`
- Primario: `Entra con l’invito`
- Nota: `I primi codici li mette chi tiene la comunità. Poi chi è dentro invita un vicino.`
- Link (desktop o secondario): `Ho già un link` → `/onboarding` (stati esistenti se manca il codice)

**Tolto:** `Apri il profilo di prova` e ogni copy sulla prova.

### Onboarding `/onboarding`

Stessa porta visiva (hero SAV_07 + pannello `paper`), form identità sul pannello, non a tutta foto.

- Valido: titolo `Entra con un invito` · lead `Invito di {nome}, {luogo}. Nome, paese, due righe. Il punto sulla mappa è facoltativo.`
- Label: `Nome` · `Dove abiti` · `Cosa ti va di scambiare`
- Hint luogo: `Il paese o la frazione bastano.`
- Primario: `Entra in Communia`
- Senza codice: `Manca l’invito` · `Torna all’ingresso`
- Codice sconosciuto: `Questo invito non è valido` · `Torna all’ingresso`
- Già dentro: `Sei già dentro` · `Sei {nome}. Per aprire un altro invito, esci.` · `Esci`
- Mappa: sezione sotto i campi, fondo `paper`, `Tocca la mappa nel punto che vuoi mostrare.` / `Punto messo. Puoi spostarlo.`

### Invita `/invita`

Hero SAV_07 in testa, poi `paper`. Titolo `Invita una persona`. Corpo: `Manda questo link a chi abita da queste parti. Chi lo apre scrive nome, luogo e due righe.` Blocco link selezionabile, `Copia il link`, `Link copiato.`, `Il codice del tuo invito è {codice}.`

### Bacheca `/bacheca`

**Mobile:** `Hero/Mobile` Expanded (Savigno; prototype → Collapsed) → riga `Scambi conclusi` (spec di navigazione) → toolbar (conteggio + `Inserisci un annuncio`) → cerca → chip categoria → chip tipo → feed poster (card full-bleed).

**Desktop:** sidebar fissa + `Hero/Desktop` Expanded (Savigno) in testa al main → riga `Scambi conclusi` → toolbar in riga + chip + **due colonne**.

**Stati**

- Contenuto: poster.
- Vuoto filtri: pannello `Nessun annuncio con questi filtri.` · `Togli i filtri`
- Vuoto board: `La bacheca è vuota. Metti il primo annuncio.`
- Primo load: tre skeleton `paper`, non empty.
- Errore rete: banner chrome, feed stale.

**Testi**

- `Bacheca`
- `{n} annunci` / `1 annuncio`
- La riga `Scambi conclusi` (testi e meta) è nella spec di navigazione. Non è un text link nel feed.
- Placeholder: `Annuncio, nome o paese`
- Chip: `Tutte` · categorie esistenti · `Tutti i tipi` · tipi esistenti
- CTA: `Inserisci un annuncio`
- Hero desktop (facoltativo, una riga): `Cibo, lavoro, passaggi e ore tra colline.`

Via il lead enciclopedico sotto il titolo. Disco dorato accanto alla distanza se c’è un punto.

### Chat `/chat` e `/chat/[id]`

Hero in testa (lista SAV_07, thread Savigno), poi fondo `paper`.

- Lista: righe (avatar `cardEarth` + iniziale, nome, anteprima, quando). Vuoto: `Non hai ancora messaggi. Si scrive a partire da un annuncio.`
- Thread: bolle mie `leafWash`, altrui `cardEarth`, composer fisso sopra le tab. Placeholder `Scrivi un messaggio`. Hint invariato: inviare non conta come scambio.
- Lead lista: `Si scrive da un annuncio. Inviare non è uno scambio.`

### Altre rotte (hero in testa, contenuto su `paper`)

Stesso chrome. Foto dal ciclo. Frame in coppia nel file Figma.

- **Mappa:** hero savigno4 → titolo + lead una riga + mappa OSM; pin `goldenrod`.
- **Calendario / evento nuovo:** hero savigno2 / savigno3 → lista e form su `paper`.
- **Profilo:** hero savigno4 → identità, reputazione, ore, foto del profilo e `Invita una persona`. Niente link Enciclopedia: è una tab. Niente chip Prova. Disco, azioni della foto e chiarimento sull’elenco personale sono nella spec di navigazione.
- **Annuncio / nuovo / concludi / scambi / avvisi / enciclopedia:** hero dal ciclo → card e form su `paper`; pin dorato solo su luogo/concluso.
- **404:** hero + `paper`, `Questa pagina non c’è.` · `Bacheca` se dentro, `Ingresso` se fuori.

### Banner / rete (chrome, una riga)

- Dispositivo: `I dati restano su questo dispositivo.` · chip `Su questo dispositivo`
- Comunità: `I dati sono nella comunità.` · chip `In comunità`
- Errore: `Non riesco a raggiungere la comunità. Restano i dati su questo dispositivo.` · `Riprova`
- Ricarica: chip `Aggiorno…`
- **Niente** chip `Prova`.

---

## Che cosa non cambia

- Rotte Expo (`/`, `/bacheca`, `/mappa`, `/chat`, `/calendario`, `/evento-nuovo`, `/profilo`, `/invita`, `/onboarding`, annunci, scambi, enciclopedia, avvisi).
- Casi d’uso: entrare con invito, invitare, pubblicare, scrivere, segnare uno scambio concluso, reputazione e ore.
- Dominio in `src/domain`, persistenza dietro store / Supabase opzionale.
- Quattro sezioni in tab e in sidebar: Bacheca, Mappa, Calendario, Enciclopedia. Profilo, avvisi e messaggi si aprono dal menu della persona.
- Interfaccia in italiano. Mappa Leaflet / OSM.
- NativeWind 4 nel prototipo. Un solo progetto Expo (niente API nostra in questo passo).

In Figma è già così: chrome a due breakpoint, hero fotografico, contenuto su `paper`, token della collezione `Communia`, ingresso senza prova, `Logo/Esteso` / `Logo White`, card full-bleed.

---

## Note per frontend

Pezzi, Type/*, cartelle `src/ui/…` e mapping Figma → codice: spec atomic. Qui resta il telaio.

- Breakpoint `lg` = 1024px. Hero: ciclo foto sopra, crop FILL; porta FullBleed, altre Expanded → Collapsed allo scroll.
- Marchio una volta per schermata. Slogan fuori dal logo.
- Campo codice in porta: `/onboarding?codice=`. `enterTrial` fuori dalla UI.
- `goldenrod` non sui bottoni.

## Fatti già nel file

1. Token `paper` / `mist` / `sidebar` / `forest` / `leafInk` come in tabella: attuali, collezione `Communia`.
2. Breakpoint desktop a **1024px** (non 768): tab sotto, sidebar da 1024.
3. Campo codice sulla porta, oltre al deep link `/onboarding?codice=`.
4. File Figma: **`MAiPWb7RDOpLfy7fiCC0ui`**, pagina `Schermate` `0:1`. Non usare `xTQ2z037njprYxEGbSCOrU`.
5. `Logo/Communia` pittogramma `5:1713` + `Logo/Esteso` + `Logo White`. Foto Valsamoggia/Savigno (cinque file), non Getty.
6. Card: in mock `Illu/Orto` full-bleed; in prodotto fascia tinta se non c’è un’immagine dell’annuncio.
7. Chat desktop a due riquadri (lista | thread): **c’è** nel file (`Thread / desktop 1280×800`).
8. Primi codici «mintati dal backend» da Pasquale: la UI non mostra un mint; mostra solo «chi tiene la comunità» + `/invita`. Il mint è compito backend.
9. Componenti e prototype Bacheca stanno nel file della persona (logo, hero, NoticeCard, Smart Animate). Gli id del menu sono nella spec di navigazione.

---

## Per le istruzioni del ruolo design

Bullet copiabili per `.cursor/agents/` e `.agents/skills/` (li aggiorna l’orchestratore, non questo ruolo):

- Lo stile di prodotto si chiama **Carta e collina**. Organic Biophilic è storico e non è il contratto.
- Fonte visiva: file Figma [Communia — sistema visivo (Copy)](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-) (`fileKey` `MAiPWb7RDOpLfy7fiCC0ui`, pagina `Schermate` `0:1`). Non usare `xTQ2z037njprYxEGbSCOrU`.
- Token da usare: collezione Figma **`Communia`**, mode Light — `linen` `#F4EFE2`, `paper` `#FFFEF6`, `forest` `#1F6B32`, `bark` `#8B4513`, `olive` `#6B8E23`, `sky` `#87CEEB`, `goldenrod` `#DAA520`, `leafInk` `#12351F`, `leafText` `#2A4A32`, `mist` `#E4DDD0`, `leafWash` `#E6F0E4`, `cardEarth` `#F3E6D8`, `note` `#F6E7B8`, `sidebar` `#F7F1E4`.
- `goldenrod` solo su segni, pin, disco luogo e badge avvisi. Mai su bottoni, tab, link o banner.
- Non inventare una palette di prodotto e non copiare un kit esterno (Material, indigo, slate, viola, dashboard).
- Telaio: hero fotografico in testa, contenuto su `paper`; tab < 1024, sidebar ≥ 1024; `Logo/Esteso` su carta, `Logo White` sull’hero telefono.
- Pezzi e tipo: `docs/superpowers/specs/2026-12-05-atomic-design.md`. Niente tabellone di palette.

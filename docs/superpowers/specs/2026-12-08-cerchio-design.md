# Communia: il cerchio (proposta e conferma)

Data: 8 dicembre 2026  
Stato: **accettata** dall’orchestratore (solo testo; Figma escluso dalla persona per questo taglio).  
Non sostituisce il sistema visivo, la navigazione né l’atomic. Pezzi: [`2026-12-05-atomic-design.md`](2026-12-05-atomic-design.md). Riga Scambi conclusi: [`2026-12-04-navigazione-menu-design.md`](2026-12-04-navigazione-menu-design.md). Indice: [`README.md`](README.md). Board: [`docs/board/us-cerchio.md`](../../board/us-cerchio.md).

Il backend aggiorna [`docs/api/v1.md`](../../api/v1.md); qui si descrive il comportamento che le schermate mostrano.

## Intent

Un **cerchio** si chiude quando due persone concordano che un dono, uno scambio, un prestito o ore di banca del tempo sono andati a buon fine. Chi propone non conclude da solo: l’altra persona **conferma**; solo allora salgono il numero della comunità, la reputazione e (se `kind === 'banca'`) le ore. Chi offre su un annuncio **sceglie** con chi chiudere, non vince il primo messaggio in chat. Gli annunci **aperti** restano in bacheca; i **chiusi** stanno sotto, più quieti, con il racconto dello scambio confermato.

## Perché (contesto prodotto, già deciso)

- Confronto con reti tipo Buy Nothing: scelta di chi chiude, annuncio che non resta disponibile per sempre, gratitudine legata allo scambio — **senza** terzo tipo Gratitudine, badge Flash/Simmer, raggio in miglia.
- Fiducia da ciò che è successo, non da metafore o voti inventati; chi non ha ancora chiuso un cerchio con feedback **non** appare come punteggio basso.
- Banca del tempo: un’ora è un’ora; le ore si muovono solo su scambi `banca` **confermati**; un dono non tocca il saldo; saldo negativo = «la comunità ti ha dato una mano», non debito.

## Non cambia

- Rotte: nessuna nuova. Stessi template `AppTemplate`, stesso chrome (tab, sidebar, `userMenuButton`, hero fotografico).
- Mappa, calendario, enciclopedia, introduzione, porta, onboarding, thread chat (struttura), inviti.
- Palette **Carta e collina**; `goldenrod` solo dove già previsto (badge avvisi, pin, segni luogo/scambio su mappa — non su CTA tab link).
- Tipi annuncio: intento `offro` | `cerco`; kind `dono` | `scambio` | `prestito` | `banca`; categorie da dominio.
- Dopo l’invio della proposta si arriva ancora su `/scambio-concluso` (`replace` da `/concludi`).
- Ingresso al diario comunitario: sola riga `CompletedExchangesRow` in cima a `/bacheca` (testi riga come in navigazione).
- Un messaggio in chat **non** è uno scambio e **non** crea proposta da solo.
- Nel thread, il link verso `/concludi` segue la stessa regola dell’annuncio: se il thread ha un annuncio e non sei l’autore, il link non c’è; se sei l’autore, il testo è «Chiudi il cerchio»; se non c’è annuncio, «Proponi uno scambio».

## Modello (ciò che le schermate leggono)

### Annuncio

| Campo | Valori | Default dati vecchi |
| --- | --- | --- |
| `status` | `aperto` \| `chiuso` | `aperto` se assente |

I nuovi annunci nascono `aperto`. Un annuncio `chiuso` **non** torna `aperto`.

### Scambio

| Campo | Valori | Default dati vecchi |
| --- | --- | --- |
| `status` | `attesa` \| `confermato` | `confermato` se assente |
| `noticeId` | id annuncio o nullo (scambio libero) | nullo |
| `proposedBy` | id di chi propone | (legacy: trattare come già confermato senza blocco attesa) |
| `score` | 1–5, sulla proposta | come oggi su scambi legacy confermati |

Restano come oggi, solo se `kind === 'banca'`: `hours`, `giverId`. Reputazione e ore della persona **non** si aggiornano in client/server finché `status !== 'confermato'`.

### Conteggi

- Riga **Scambi conclusi** in bacheca (`CompletedExchangesRow`): `n` = solo scambi `confermato` nella comunità.
- Numero grande su `/scambio-concluso`: solo `confermato`.
- Toolbar bacheca («`{k} annunci`»): solo annunci `aperto` che passano i filtri.

## Regole di dominio (comportamento UI)

| Azione | Chi | Effetto visibile |
| --- | --- | --- |
| **Proposta** (da annuncio) | Solo autore dell’annuncio `aperto` | Crea scambio `attesa` con `noticeId`; annuncio resta `aperto` finché non c’è conferma |
| **Proposta** (libera) | Qualsiasi membro | Scambio `attesa`, `noticeId` nullo; da `/concludi` senza `annuncio` o da profilo «Proponi uno scambio» |
| **Conferma** | Solo l’altra persona (non `proposedBy`) | `attesa` → `confermato`; reputazione dell’altra persona (media del `score`); ore solo se `banca`; se `noticeId`, annuncio → `chiuso` |
| **Ritiro** | Solo `proposedBy`, solo se `attesa` | Scambio rimosso; annuncio resta `aperto`; nessun movimento ore/reputazione |

Vincoli:

- Al massimo **uno** scambio `attesa` per annuncio (`noticeId` uguale).
- Non si propone chiusura su annuncio già `chiuso`.
- Non si propone un secondo `attesa` sullo stesso annuncio.
- Chi propone **non** può confermare la propria proposta.

### API (comportamento, non contratto JSON)

Sostituisce per questo taglio il `POST` immediato che oggi descrive [`docs/api/v1.md`](../../api/v1.md): **proposta**, poi **conferma** (e **ritiro** da chi ha proposto). Il board e gli elenchi espongono `status` annuncio e scambio. Stesse regole nello store locale quando non c’è API.

## Schermate e stati

Stessi telai e pezzi dell’inventario atomic (`NoticeCard`, `Field`, `ChoiceGroup`, `Button`, `ListRow`, `CompletedExchangesRow`, `Type/*`). Nessun frame Figma nuovo in questo taglio.

### `/nuovo`

Campi invariati. Sotto il lead esistente («Poche cose…»), due frasi `Type/Body` aggiuntive (non un manuale):

1. «Chi offre sceglie a chi dare o scambiare, non è il primo che scrive.»
2. «Le ore della banca del tempo si segnano solo quando l’altra persona conferma; un dono non muove il saldo.»

### `/bacheca`

Ordine invariato: riga Scambi conclusi → toolbar conteggio + «Inserisci un annuncio» → cerca → chip → feed.

- **Feed principale:** solo annunci `aperto` (filtrati come oggi).
- **Conteggio** in toolbar: solo aperti che passano i filtri (etichetta `1 annuncio` / `{n} annunci`).
- **Sotto il feed**, se esiste almeno un `chiuso` filtrato: titolo di sezione `Type/Title` o etichetta semibold equivalente: **«Cerchi chiusi»**; stesse `NoticeCard`, trattamento più quieto (stesso componente; corpo e meta leggeri — niente nuovo token: stessi colori, gerarchia inferiore alla lista aperti). Su ogni card chiusa, **una riga `Type/Meta`** (`bark`) con il **racconto** (`summary`) dello scambio `confermato` collegato a quell’annuncio.

**Vuoti**

| Situazione | Testo |
| --- | --- |
| Nessun annuncio in assoluto | «La bacheca è vuota. Metti il primo annuncio.» (riga Scambi conclusi resta) |
| Nessun `aperto` ma ci sono `chiusi` (senza filtri che azzerano tutto) | «Nessun annuncio aperto. I cerchi chiusi sono qui sotto.» |
| Filtri attivi, zero risultati su entrambe le liste | Resta «Nessun annuncio con questi filtri.» + eventuale «Togli i filtri» |

I filtri (cerca, categoria, tipo) agiscono **sia** sugli aperti **sia** sui chiusi.

### `/annuncio/[id]`

| Stato | Chi | Cosa si vede |
| --- | --- | --- |
| `aperto`, autore, nessun `attesa` su questo annuncio | Autore | `Button` primary **«Chiudi il cerchio»** → `/concludi?annuncio={id}`; meta «Questo annuncio è tuo.» |
| `aperto`, autore, c’è `attesa` con `noticeId` | Autore | Testo **«In attesa di {nome}»** (`nome` = l’altra persona); `Button` ghost **«Ritira la proposta»** (non un secondo «Chiudi il cerchio») |
| `aperto`, non autore | Altri | **«Scrivi a {nome}»** (primary); **nessun** link «Segna uno scambio concluso» |
| `chiuso` | Tutti | `Meta` **«Cerchio chiuso»** + racconto dello scambio confermato; niente bottone chiusura; se non autore, chat resta |

**Card persona** (riquadro autore): se `feedbackCount === 0`, non mostrare «0 su 5». Testo: **«Ancora nessun cerchio chiuso con un feedback.»** Se ha feedback, invariato (`Reputazione: {media} su 5 · {n} feedback`).

Rimuovere per tutti il `TextLink` «Segna uno scambio concluso» e la meta sotto che oggi spiega il messaggio (il messaggio resta possibile via chat, non conta come scambio).

### `/concludi`

È la **proposta**, non la chiusura immediata.

- **Titolo hero** (come oggi da `photos` / overlay): con query `annuncio` → **«Chiudi il cerchio»**; senza → **«Proponi uno scambio»**.
- Lead: si può tenere la frase esistente sul valore condiviso e il messaggio che non entra nel conto; senza promettere che il numero sale subito.
- Campi: come oggi (Con chi, Tipo, Che cosa è successo, ore e chi ha dato se `banca`, feedback 1–5).
- **Meta** sotto il feedback: sostituire «Il numero della comunità sale di uno» con **«L’altra persona deve confermare. Fino ad allora reputazione e ore non si muovono.»**
- **CTA primary:** **«Proponi lo scambio»** (non «Segna come concluso»).
- Invio valido → `/scambio-concluso`.

**Errori** (lettera come in dominio/store, riusare quelli esistenti più i nuovi):

| Condizione | Messaggio |
| --- | --- |
| Manca l’altra persona | «Scegli l’altra persona.» |
| Racconto corto | «Scrivi che cosa è successo.» |
| Feedback | «Scegli un feedback da 1 a 5.» |
| Ore banca | «Scrivi le ore, per esempio 2 o 1,5.» |
| Già `attesa` su annuncio | «Questo annuncio ha già una proposta in attesa.» |
| Annuncio `chiuso` | «Questo annuncio è già chiuso.» |
| Non autore su annuncio | «Solo chi ha messo l’annuncio può chiuderlo.» |
| Conferma di uno scambio proprio | «Non puoi confermare uno scambio che hai proposto tu.» |
| Conferma o ritiro di uno scambio già confermato | «Questo scambio è già confermato.» |
| Ritiro da chi non ha proposto | «Solo chi ha proposto può ritirare.» |

Prefill: `annuncio` e `con` come oggi; tipo da annuncio.

### `/scambio-concluso`

1. **Numero grande** (`leafInk`, come oggi): conteggio solo `confermato`.
2. **Frase** sotto (adattare quella esistente): il messaggio in chat non entra nel conto; **le proposte in attesa non entrano nel numero** — è entrato il gesto **confermato**.

   Testo proposto (sostituisce il corpo attuale mantenendo il tono):

   «Questo è il numero degli scambi confermati nella comunità. Le proposte in attesa e i messaggi non entrano nel conto: entra il gesto che l’altra persona ha confermato.»

3. Link: «Torna alla bacheca», «Guarda reputazione e ore» (invariati).

4. Se **tu** sei l’altra persona su una o più proposte `attesa`: blocco titolo **«Da confermare»**; per ciascuna: racconto, tipo (`kindLabel`), ore se `banca`; solo **`Button` primary «Conferma»** (niente ritiro).

5. Se **tu** hai proposte `attesa`: blocco **«In attesa»**; racconto, tipo, ore se serve; **`Button` ghost «Ritira»**.

6. **Elenco comunità** degli ultimi `confermato` (data, tipo, nomi delle due persone, racconto) — non solo il numero. Usare `Type/Body` / `ListRow` come pattern elenco; ordine recente prima.

7. **Vuoto:** nessun `confermato` e nessuna tua `attesa` rilevante: **«Ancora nessuno. Un messaggio non entra in questo elenco.»**

### `/profilo`

**Reputazione:** se `feedbackCount === 0`, niente cifra né «—». Testo al posto del numero grande: lasciare il riquadro con meta **«Il primo cerchio non è ancora chiuso.»** (sotto «Reputazione»). Se `feedbackCount > 0`, invariato (`{media} su 5`, `{n} feedback`).

Saldo ore e paragrafo sul saldo negativo: invariati.

Aggiungere **`TextLink` «Proponi uno scambio»** → `/concludi` (vicino a invito / introduzione).

**Elenco «Scambi a cui hai preso parte»:** include `confermato` e le tue `attesa`; per le attese aggiungere la parola **«In attesa»** nella riga (es. prefisso o segmento «In attesa · …»). Lead sotto il titolo: invariato.

### `/avvisi`

Nuovi corpi avviso (oltre a messaggi ed eventi già previsti):

| Destinatario | Corpo | `href` |
| --- | --- | --- |
| Chi deve confermare | «{nome} ti chiede di confermare uno scambio.» | `/scambio-concluso` |
| Chi ha proposto, dopo conferma | «{nome} ha confermato lo scambio.» | `/scambio-concluso` |
| Chi era l’altra persona al ritiro | «{nome} ha ritirato la proposta di scambio.» | `/bacheca` |

Sostituisce per gli scambi l’avviso legacy «{nome} ha segnato uno scambio concluso.» verso profilo.

## Note su voci esistenti (non contraddizione)

| Dove | Prima | Dopo (questo taglio) |
| --- | --- | --- |
| Hero `/concludi` | «Segna lo scambio concluso» | «Chiudi il cerchio» / «Proponi uno scambio» |
| Profilo reputazione vuota | «—» / «Ancora nessun feedback» | Nessuna cifra; «Il primo cerchio non è ancora chiuso.» |
| Card persona annuncio | «Reputazione: ancora nessun feedback» | «Ancora nessun cerchio chiuso con un feedback.» |
| Meta `/concludi` | numero comunità sale subito | conferma necessaria |
| `/annuncio` | link scambio per tutti | solo flussi sopra |

## Testi nuovi o cambiati (elenco per implementazione)

Vedi sezione schermate; sintesi:

- «Chi offre sceglie a chi dare o scambiare, non è il primo che scrive.»
- «Le ore della banca del tempo si segnano solo quando l’altra persona conferma; un dono non muove il saldo.»
- «Cerchi chiusi»
- «Nessun annuncio aperto. I cerchi chiusi sono qui sotto.»
- «Chiudi il cerchio»
- «In attesa di {nome}»
- «Ritira la proposta»
- «Cerchio chiuso»
- «Ancora nessun cerchio chiuso con un feedback.»
- «L’altra persona deve confermare. Fino ad allora reputazione e ore non si muovono.»
- «Proponi lo scambio»
- «Proponi uno scambio» (hero senza annuncio + link profilo)
- «Questo annuncio ha già una proposta in attesa.»
- «Questo annuncio è già chiuso.»
- «Solo chi ha messo l’annuncio può chiuderlo.»
- Frase adattata su `/scambio-concluso` (confermati vs attese/messaggi)
- «Da confermare»
- «Conferma»
- «In attesa»
- «Ritira»
- «Il primo cerchio non è ancora chiuso.»
- «{nome} ti chiede di confermare uno scambio.»
- «{nome} ha confermato lo scambio.»
- «{nome} ha ritirato la proposta di scambio.»

Errori già in uso da **non** cambiare: «Scegli l’altra persona.» «Scrivi che cosa è successo.» «Scegli un feedback da 1 a 5.» «Scrivi le ore, per esempio 2 o 1,5.»

## Tolto / non fare

- Route, tab, colori o tipi di post nuovi.
- Gratitudine come post, temperatura, TimeCoin, iscrizione aperta.
- Assegnazioni a frontend/backend in questa spec.

## Figma — allineamento telai (8 dicembre 2026)

**Account** (`whoami`, 8 dicembre 2026): Pasquale Merolle · `pasquale.merolle@fifthbeat.com` · piano **Pasquale Merolle's team** (Starter, admin). File `MAiPWb7RDOpLfy7fiCC0ui`, pagina `Schermate` `0:1`.

**Stato:** la quota tool MCP Figma (Starter) si è esaurita dopo `create_session`; `use_figma` e `get_metadata` non hanno girato. **Nessun nodo modificato** in questa sessione. Task design `us-cerchio` resta **In Progress** fino al riallineamento.

**Telai da aggiornare** (nomi nel file, sezioni `Pagine · 02 Bacheca` `2014:1967`, `Pagine · 06 Profilo` `2014:1979`, `Pagine · 09 Scambi` `2014:1985`; coppie mobile 390×844 e desktop 1280×800 salvo dove indicato):

| Rotta | Telaio (nome file) | nodeId noto | Aggiornato |
| --- | --- | --- | --- |
| `/bacheca` | Bacheca / mobile · desktop | mobile scroll 0 `1:127`, scroll basso `29:2322`; desktop id da risolvere in file | no |
| `/bacheca` (vuoto: solo chiusi) | Bacheca vuota / mobile · desktop | id da risolvere | no |
| `/bacheca` (sezione chiusi) | stesso telaio bacheca con feed + «Cerchi chiusi» | — | no |
| `/annuncio/[id]` | Dettaglio annuncio / mobile · desktop | id da risolvere | no |
| `/nuovo` | Nuovo annuncio / mobile · desktop | id da risolvere | no |
| `/concludi` | Concludi scambio / mobile · desktop | id da risolvere | no |
| `/scambio-concluso` | Scambi conclusi / mobile · desktop | id da risolvere | no |
| `/profilo` | Profilo / mobile · desktop | `3:1360`, `3:1301` | no |
| `/chat/[id]` | Thread (solo link chiusura in chat, se presente) | id da risolvere | no |

**Nodi aggiornati in sessione:** *(nessuno)*.

**Copy da applicare al rientro:** testi e stati nelle sezioni schermate sopra; in chat solo «Chiudi il cerchio» / «Proponi uno scambio» come da regola thread in «Non cambia».
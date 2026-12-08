# Communia: mappa dei vicini

Data: 7 dicembre 2026  
Stato: **In Review** (telai nel file; spec da approvare prima del codice).  
Non sostituisce il sistema visivo né la navigazione. Pezzi e `Type/*`: [`2026-12-05-atomic-design.md`](2026-12-05-atomic-design.md). Indice: [`README.md`](README.md). Board: [`docs/board/us-03-mappa.md`](../../board/us-03-mappa.md).

File Figma: [Communia — sistema visivo (Copy)](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-)  
`fileKey`: `MAiPWb7RDOpLfy7fiCC0ui` · pagina `Schermate` `0:1` · sezione `Pagine · 03 Mappa` `2014:1970`.

Il file è la fonte visiva. Se questa spec dissente, si aggiorna la spec.

## Intent

Sulla rotta `/mappa` si vedono i vicini sulla carta OSM: pin con volto, anello del **tipo di membro**, overlay per la propria posizione e per il percorso. Hover (tavolo) e tap (telefono) non sono la stessa cosa. Si dice **posizione**, non «punto».

## Perché

Il telaio precedente aveva ellissi `goldenrod` da 14px e, sul telefono, una carta stretta con un `Button` sotto. Il desktop Main `2011:2243` è già a carta 952×656, padding 40, hero 85. Questo taglio allinea il mobile, mette le azioni **sulla carta**, e rende visibile il tipo senza aprire il form anagrafico.

## Non cambia

- Rotte, tab, sidebar, hero savigno4, `AppTemplate`, disco `userMenuButton`.
- Palette della collezione **Communia**. Nessun token nuovo. Nessun kit Material.
- Form e dettaglio del tipo di membro (scelta in onboarding/profilo): **fuori**. Chip e anello restano visibili su mappa (e, quando ci sarà, sul profilo).
- Filtro «solo annunci aperti», arrotondamento GPS, pin degli eventi calendario.
- `Button/Primary` e `Button/Ghost` restano master: le CTA del tooltip e del pannello sono **istanze**, non copie staccate. `goldenrod` non va su CTA, tab, link.
- Istanze A–D sulle pagine: non si staccano.

## Tipi di membro (chiusi)

Quattro valori. Colore = anello del pin, disco della legenda, chip nel pannello. Token esistenti, mode Light.

| Valore | Etichetta | Token | Hex |
| --- | --- | --- | --- |
| `persona` | Persona | `forest` | `#1F6B32` |
| `associazione` | Associazione | `olive` | `#6B8E23` |
| `impresa` | Impresa | `bark` | `#8B4513` |
| `gruppo` | Gruppo | `sky` | `#87CEEB` |

Chi è in sessione: **anche** un anello esterno `goldenrod` (`Self=On` su `MapPin`). Il tipo resta quello della persona; l’oro non sostituisce l’anello tipo e non colora i bottoni.

## Schermate e stati

Coppia 390×844 / 1280×800. Tab Mappa accesa. Contenuto su `paper` sotto l’hero. Carta OSM a **larghezza colonna** sotto il lead: mobile padding 16; desktop Main padding 40, carta 952×656 (`3:913` nel Main `2011:2243`). Niente `Button` sotto la mappa.

| Stato | Mobile | Desktop |
| --- | --- | --- |
| Default | `3:829` | `3:877` (Main `2011:2243`) |
| Pannello vicino | `2118:3778` dal **basso** | `2118:3845` da **sinistra** sulla carta |
| Tooltip hover | — (tap = pannello) | `2118:3830` |
| Percorso: scegli partenza/arrivo | `2118:3791` | `2118:3860` |
| Percorso: tracciato | `2118:3804` | `2118:3875` |
| Percorso: errore | `2118:3817` | `2118:3890` |

Sulla carta (tutti gli stati default e cloni):

- **Legenda** `MapLegend` in alto a sinistra.
- **Dock** `MapDock` in **basso a destra sulla carta**.
- **Pin** `MapPin`: istanza `Chrome/Avatar` (volto o iniziale), non ellisse 14px.

Chi è senza posizione non ha pin: sta in un elenco a parte (fuori da questi telai come lista dedicata; il prodotto la mostra sotto o al posto della carta se *tutti* mancano — non è un filtro annunci). Cluster e fit-bounds sono comportamento carta, non pezzi nuovi.

### Overlay (dock)

Quattro azioni, target 44×44, stroke `mist`, fondo `paper`, icone `leafInk`. Non `goldenrod`. Ordine:

1. Usa la posizione GPS  
2. Metti la posizione (diventa **Sposta la posizione** se una c’è già)  
3. Togli la posizione  
4. Calcola percorso  

Nel file il master `MapDock` `2117:2581` ha le etichette visibili (accessibilità). Sul telefono il dock etichettato è largo: in prodotto le stesse quattro stringhe restano `accessibilityLabel` / testo visibile; si può stringere a colonna di sole icone **purché** le etichette restino per lettori di schermo e il tavolo possa mostrare il dock etichettato. Quota Figma Starter esaurita dopo il default mobile: non si è ricompattato il master in questa sessione.

### Hover (solo desktop, puntatore)

`MapTooltip` accanto al pin: nome, luogo · tipo, distanza in **linea d’aria**, `Button/Ghost` **Calcola percorso**. Tap/click sul pin apre il pannello, non si ferma al tooltip.

### Pannello (click / tap)

Da **sinistra** sul desktop (sopra la carta, non al posto della sidebar). Dal **basso** sul telefono, sopra la tab bar.

Contiene: nome (`Type/Title`), luogo (`Type/Meta`, `bark`), chip tipo (`Chip/Idle`), distanza in linea d’aria, **Annunci aperti** (istanze `ListRow`), `Button/Primary` **Scrivi**, `Button/Ghost` **Calcola percorso**.

### Percorso

Banner `MapRouteBanner` sulla carta.

- Scelta: titolo `Scegli la partenza, poi l’arrivo.` · meta `Due persone o due posizioni sulla carta.`
- Tracciato: linea `forest` sulla OSM; titolo `Percorso` · meta `A piedi · 18 min · 1,4 km  ·  In auto · 6 min` (numeri di esempio).
- Errore: fondo `note` · `Non riesco a calcolare il percorso.` · `Riprova quando la rete risponde.`

Due persone o due posizioni. Piedi e auto. Calcolo in-app (ORS lato API, non nel client).

## Testi italiani

Lead (mobile e desktop):

> Ogni persona mette la posizione che vuole, anche solo il paese. La distanza è in linea d’aria.

Hero titolo: `Mappa`.

Tooltip esempio: `Elena B.` · `Savigno · persona` · `1,2 km in linea d’aria` · CTA `Calcola percorso`.

Dock: vedi overlay. Legenda titolo `Tipi` · `Persona` · `Associazione` · `Impresa` · `Gruppo`.

Pannello: `Annunci aperti` · `Scrivi` · `Calcola percorso`.

Niente «punto» nei testi visibili di questi telai. I campi dati restano `lat` / `lng`.

## Pezzi atomic (nuovi)

Istanze, non copie. Master in A/B (pin accanto a C per spazio canvas).

| Pezzo | nodeId | Ruolo |
| --- | --- | --- |
| `Icon/Gps` | `2117:2519` | Dock: GPS |
| `Icon/Posizione` | `2117:2523` | Dock: metti/sposta |
| `Icon/TogliPosizione` | `2117:2530` | Dock: togli |
| `Icon/Percorso` | `2117:2535` | Dock: percorso |
| `MapPin` | `2117:2536` | VARIANT `Kind` persona\|associazione\|impresa\|gruppo · `Self` Off\|On · contiene `Chrome/Avatar` |
| `MapDock` | `2117:2581` | Overlay azioni |
| `MapLegend` | `2117:2614` | Legenda tipi |
| `MapTooltip` | `2117:2628` | Hover desktop · TEXT `Nome`, `LuogoTipo`, `Distanza` + Ghost |
| `MapPanel` | `2117:2634` | Pannello click · TEXT `Nome`, `Luogo`, `Distanza` + chip, `ListRow`, Primary, Ghost |
| `MapRouteBanner` | `2117:2653` | TEXT `Titolo`, `Meta` |

Varianti pin: `Kind=persona, Self=Off` `2117:2537` · `Self=On` `2117:2542` · associazione `2117:2548` / `2117:2553` · impresa `2117:2559` / `2117:2564` · gruppo `2117:2570` / `2117:2575`.

Riuse: `Button/Primary` `1:44`, `Button/Ghost` `1:46`, `Chip/Idle` `1:50`, `ListRow` `3:492`, `Chrome/Avatar` `2024:2006`. Carta placeholder fill `sky`.

## Misure

- Mobile `3:829`: 390×844. Body padding 16, gap 8. Carta OSM `3:838` larghezza colonna (358 con pad 16), altezza FILL sotto il lead, raggio 16, stroke `mist`. Hero titolo `Mappa` (istanza `Hero/Mobile`). Tab `Active=Mappa`.
- Desktop `3:877`: 1280×800. Sidebar 248. Main `2011:2243` 1032×800. Hero 85. Content padding 16/40, lead + carta **952×656** `3:913`.
- Pin 40×40 (anello tipo 36, avatar ~28; sé: anello oro 40 + tipo 34 + avatar 26).
- Dock: icone in cerchio 44, gap 8, raggio card 16, ombra come menu (`forest` ~14%, y 4, blur 16).
- Tooltip raggio 12, padding 12–14.
- Pannello desktop larghezza 320, altezza carta. Mobile larghezza colonna 358, raggio in prodotto 20 in alto (sheet).

## Fuori da questo taglio

Filtro solo-annunci, arrotondamento GPS, pin calendario, form tipo membro, quinta tab, kit, `detachInstance`.

Onboarding: i testi «punto» della spec visiva 3 dicembre restano finché un taglio onboarding non li riallinea; **questa** pagina usa solo «posizione».

## Quota Figma

Piano Starter. Dopo il telaio mobile default e i cloni, `get_screenshot` / `use_figma` hanno risposto limite MCP. Desktop default, tooltip e pannello esistono sul canvas (id sopra) ma non sono stati ri-screenshotati in questa sessione. Eventuale compressione del dock sul telefono: giro Figma successivo dopo quota, senza cambiare copy né token.

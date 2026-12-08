# Communia: gerarchia Atomic Design

Data: 5 dicembre 2026  
Aggiornato: 6 dicembre 2026 (`DisplayTitle` 28 Inter vs `Type/Title` 22; Type/* in Figma restano quelli del 5)  
Stato: fonte unica di **componenti e tipo**. Approccio **2** scelto dalla persona.  
Non sostituisce il sistema visivo né la navigazione. Indice: [`README.md`](README.md).

- Telaio e token colore: [`2026-12-03-visual-system-design.md`](2026-12-03-visual-system-design.md) (**Carta e collina**, collezione Figma `Communia`)
- Chrome, quattro sezioni, `userMenuButton`, riga Scambi conclusi: [`2026-12-04-navigazione-menu-design.md`](2026-12-04-navigazione-menu-design.md)
- Introduzione al primo ingresso (nel contratto frontend): [`2026-12-04-introduzione-design.md`](2026-12-04-introduzione-design.md)

Fonte visiva: [Communia — sistema visivo (Copy)](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-) (`fileKey` `MAiPWb7RDOpLfy7fiCC0ui`, pagina `Schermate` `0:1`). Libreria `A · Atomi` … `D · Template` a x negativa; pagine `Pagine · 01`–`10` a destra. Stile **Carta e collina**. Niente kit Material. Niente quinta tab.

## Intent

Un nome per ogni pezzo, uguale in Figma e in Expo: atomi → molecole → organismi → template → pagine. Il telaio resta hero fotografico, contenuto su `paper`, quattro tab / sidebar, menu della persona.

## Non-goals

- Cambiare rotte, dominio, store, schema o policy Supabase.
- Questa spec non implementa `/introduzione`: la rotta è nel contratto frontend.
- Restylare Carta e collina, nuova palette, ricreare `11 · Confronto`.
- Attivare Code Connect nel file (piano Starter: serve Org/Enterprise Dev/Full). Il mapping sta in questa spec.

## Anti-goals

- Kit Material, indigo, slate, viola, dashboard. Scala tipo Material. Quinto font.
- `goldenrod` su CTA, tab, link o banner.
- `detachInstance` sulle pagine. Copie locali al posto delle istanze A–C.
- Slogan dentro il logo. Due marchi sulla stessa schermata.

---

## Type/* (atomi)

Stili locali nel file. UI **Inter**. Display **PT Serif** solo sul wordmark «Communia». Slogan: `Type/Body` o `Type/Title` piccolo, **fuori** dal logo. Fill legato a variabili `Communia` dove il colore è fisso. `Type/Button`: bianco su `kind=primary`, `leafInk` su `kind=ghost`.

Componenti testo in `A · Atomi`, proprietà TEXT `children` (Code Connect futuro). Le pagine applicano lo **stile** sul testo; non è obbligatorio istanziare `Type/*` dentro Hero o Tab.

| Stile Figma | nodeId stile | Componente | Size | Weight | Colore | File codice |
| --- | --- | --- | --- | --- | --- | --- |
| `Type/Display` | `S:cf578c949ddd9ec1d86ef608633204d984edee4b,` | `2090:2404` | 28 | Regular PT Serif | `leafInk` `#12351F` | wordmark in `LogoEsteso` / `LogoWhite` |
| `Type/Title` | `S:41f4f58ac48c4ddaa0a8c94b65ed499edc407a72,` | `2090:2406` | 22 | Semi Bold Inter | `leafInk` `#12351F` | `src/ui/atoms/Title.tsx` |
| *(prodotto)* `DisplayTitle` | — (non è uno stile `Type/*` nel file) | — | 28 | Semi Bold Inter, leading 34 | `leafInk` `#12351F` | `src/ui/atoms/DisplayTitle.tsx` — solo titolo di passo in `/introduzione` |
| `Type/Body` | `S:7dde2f271e644a8b5cd41598bebe84f8c46b881d,` | `2090:2408` | 16 | Regular Inter | `leafText` `#2A4A32` | `src/ui/atoms/Body.tsx` |
| `Type/Meta` | `S:779732c53bc73b8689fe559e887bafbe401216f3,` | `2090:2410` | 13 | Regular Inter | `bark` `#8B4513` | `src/ui/atoms/Meta.tsx` |
| `Type/Label` | `S:c49f41e7779f387faa778a61e12f3c12622bab8d,` | `2090:2412` | 16 | Semi Bold Inter | `leafInk` `#12351F` | `src/ui/atoms/Label.tsx` |
| `Type/Button` | `S:9032a8626066be7c0932544003127133041ac752,` | set `2090:2414` (`kind=primary` `2090:2415`, `kind=ghost` `2090:2417`) | 16 | Semi Bold Inter | bianco / `leafInk` | `src/ui/atoms/Button.tsx` |

Titoli sull’hero fotografico restano bianchi (overlay); non usano il fill `leafInk` di `Type/Title`. Etichette tab 11px non hanno uno stile Type. `Chrome/HeaderPaper` Title usa `Type/Title` (22) sul master; sulle pagine 01–09 il titolo sta già nell’hero: **non** duplicare HeaderPaper.

`DisplayTitle` (28 Inter Semi Bold / leading 34 / `leafInk`) **non** è `Type/Title` (22) e **non** è `Type/Display` (PT Serif 28, solo wordmark). Non si aggiunge uno stile Type in Figma per copiarlo: il titolo di passo nei telai `10 · Introduzione` è testo Inter 28 sul canvas. In prodotto è un atomo a parte. `Type/Title` resta 22 sulle altre pagine.

---

## Token colore

Fonte: collezione Figma **`Communia`**, mode Light. Il codice colore è allineato. `theme.ts` resta esadecimale solo per pin e mappa.

| Token | Hex | Uso |
| --- | --- | --- |
| `linen` | `#F4EFE2` | Campi e cerca su carta |
| `paper` | `#FFFEF6` | Liste, chat, form, tab, contenuto sotto l’hero |
| `forest` | `#1F6B32` | `Button` `kind=primary` |
| `bark` | `#8B4513` | Meta, luogo, placeholder |
| `olive` | `#6B8E23` | Alone esterno |
| `sky` | `#87CEEB` | Mappa |
| `goldenrod` | `#DAA520` | Pin, disco luogo, badge avvisi |
| `leafInk` | `#12351F` | Titoli, link, voce accesa |
| `leafText` | `#2A4A32` | Corpo, voce spenta |
| `mist` | `#E4DDD0` | Bordi |
| `leafWash` | `#E6F0E4` | Tab/nav attiva, riga Scambi conclusi |
| `cardEarth` | `#F3E6D8` | Avatar, banca del tempo |
| `note` | `#F6E7B8` | Errori di form |
| `sidebar` | `#F7F1E4` | Fondo nav desktop |

---

## Inventario (corto)

Nomi uguali in spec e codice. Varianti Figma (`State=`, `Active=`, `kind=`) sono stati, non pezzi nuovi.

**Atomi** — `Type/*` (sopra); `Button/Primary` `1:44` e `Button/Ghost` `1:46` (due master, non un set: troppe istanze da unire); `Chip` `1:48` (acceso) e `Chip/Idle` `1:50`; `Field` box nella molecola `3:488`; `BackLink` `3:502`; `Logo/Communia` `5:1713`; `Logo/Esteso` `29:1476`; `Logo White` `2022:3589`; `Chrome/Avatar` `2024:2006`; icone tab `Icon/Home` `1:21`, `Icon/Map` `1:25`, `Icon/Calendar` `1:32`, `Icon/Enciclopedia` `2024:1971`, `Icon/Send` `1:43`; icone mappa `Icon/Gps` `2117:2519`, `Icon/Posizione` `2117:2523`, `Icon/TogliPosizione` `2117:2530`, `Icon/Percorso` `2117:2535`.

**Molecole** — `Field` `3:488` (label + box); `ChoiceGroup` `2087:2316`; `CompletedExchangesRow` `2087:2310` (TEXT `title`, `meta`); `TabItem` set `2091:5036` (`Active=On` `1:52`, `Active=Off` `2091:5033`, TEXT `Label`, INSTANCE_SWAP `icon`); `SideNavItem` `1:56` e `SideNavItem/Idle` `1:60` (stesso `icon`); `userMenuButton` set `2034:2209`; `ChatRow` `1:74`; `ListRow` `3:492`; `Brand` = `Logo/Esteso` + slogan/luogo, non è un symbol; mappa: `MapPin` `2117:2536`, `MapDock` `2117:2581`, `MapLegend` `2117:2614`, `MapTooltip` `2117:2628`, `MapRouteBanner` `2117:2653` (telai: [`2026-12-07-mappa-design.md`](2026-12-07-mappa-design.md)).

**Organismi** — `Hero/Mobile` `29:1486` / `Hero/Desktop` `29:1532` (`State` Expanded / Collapsed / FullBleed); `Chrome/TabBar` `3:149` (contiene **istanze** `TabItem`); `Chrome/Sidebar` `3:294` (istanze `SideNavItem` / `Idle`); `NoticeCard` `1:65`; `Chrome/HeaderPaper` `3:481`; `GuestPanel` vive nelle pagine Ingresso, non è un master; `MapPanel` `2117:2634` (pannello mappa).

**Template** — `GuestTemplate` / `AppTemplate` in `D` (`2087:2321`, `2087:2349`, `2087:2367`, `2087:2403`). Breakpoint `lg` = 1024. Niente `PhoneFrame`.

**Pagine** — rotte in `app/`. Testi e stati nelle spec visiva e di navigazione.

| Rotta | Template |
| --- | --- |
| `/`, `/onboarding` | `GuestTemplate` |
| `/bacheca` … `/concludi`, `+not-found` dentro | `AppTemplate` |
| `/introduzione` | telaio della spec introduzione; è nel contratto frontend |

---

## Cartelle

```
src/ui/atoms/        Button, Chip, TextLink, Note, PlaceDisc, Pin,
                     Label, Title, Body, Meta, Logo/Communia, Logo/Esteso,
                     Logo White, Chrome/Avatar
src/ui/molecules/    Field, ChoiceGroup, Brand, CompletedExchangesRow,
                     userMenuButton chiuso, TabItem, SidebarItem, ChatRow, ListRow
src/ui/organisms/    Hero/Mobile, Hero/Desktop, Chrome/TabBar, Chrome/Sidebar,
                     userMenuButton aperto, NoticeCard, Chrome/HeaderPaper, GuestPanel
src/ui/templates/    GuestTemplate, AppTemplate
app/                 solo pagine (rotte)
```

---

## Code Connect (futuro)

Il piano Figma è **Starter**. `get_code_connect_suggestions` / `send_code_connect_mappings` richiedono Org/Enterprise Dev o Full. Finché il piano non sale, il mapping vive **solo qui**. Nomi proprietà = props codice.

| Figma | nodeId | Codice |
| --- | --- | --- |
| `Type/Display` | `2090:2404` | wordmark `LogoEsteso` / `LogoWhite` · TEXT `children` |
| `Type/Title` | `2090:2406` | `src/ui/atoms/Title.tsx` `Title` · TEXT `children` |
| `DisplayTitle` | — | `src/ui/atoms/DisplayTitle.tsx` · titolo passo `/introduzione` (28 Inter; non è `Type/*`) |
| `Type/Body` | `2090:2408` | `src/ui/atoms/Body.tsx` `Body` · TEXT `children` |
| `Type/Meta` | `2090:2410` | `src/ui/atoms/Meta.tsx` `Meta` · TEXT `children` |
| `Type/Label` | `2090:2412` | `src/ui/atoms/Label.tsx` `Label` · TEXT `children` |
| `Type/Button` | `2090:2414` | `src/ui/atoms/Button.tsx` etichetta · VARIANT `kind` `primary` \| `ghost` · TEXT `children` |
| `Button/Primary` | `1:44` | `<Button kind="primary" />` · TEXT `label` (`Label#1:0`) |
| `Button/Ghost` | `1:46` | `<Button kind="ghost" />` · TEXT `label` (`Label#1:1`) |
| `Chip` | `1:48` | `<Chip selected />` · TEXT `label` |
| `Chip/Idle` | `1:50` | `<Chip selected={false} />` · TEXT `label` |
| `Field` | `3:488` | `src/ui/molecules` Field · TEXT `Label`, `Value` |
| `TabItem` | `2091:5036` | `src/ui/molecules/TabItem` · VARIANT `Active` On/Off · TEXT `Label` · INSTANCE_SWAP `icon` |
| `SideNavItem` | `1:56` | `src/ui/molecules/SidebarItem` acceso · TEXT `Label` · INSTANCE_SWAP `icon` |
| `SideNavItem/Idle` | `1:60` | `SidebarItem` spento |
| `CompletedExchangesRow` | `2087:2310` | `src/ui/molecules/CompletedExchangesRow` · TEXT `title`, `meta` |
| `ChoiceGroup` | `2087:2316` | `src/ui/molecules/ChoiceGroup` (riga di `Chip`) |
| `NoticeCard` | `1:65` | `src/ui/organisms/NoticeCard` |
| `Hero/Mobile` | `29:1486` | `src/ui/organisms` Hero · VARIANT `State` Expanded/Collapsed/FullBleed |
| `Hero/Desktop` | `29:1532` | stesso `State` |
| `Chrome/TabBar` | `3:149` | `src/ui/organisms` TabBar (istanze `TabItem`) |
| `Chrome/Sidebar` | `3:294` | Sidebar (istanze `SideNavItem`) |
| `Chrome/HeaderPaper` | `3:481` | HeaderPaper · TEXT `Title`, `Lead` |
| `Logo/Esteso` | `29:1476` | `LogoEsteso` |
| `Logo White` | `2022:3589` | `LogoWhite` |
| `Logo/Communia` | `5:1713` | pittogramma |
| `userMenuButton` | `2034:2209` | VARIANT `Stato` Chiusa/Aperta |
| `Chrome/Avatar` | `2024:2006` | VARIANT `Face` |

`Button/Primary` + `Button/Ghost` restano due master: unirli in un set `kind` romperebbe le istanze già in pagina. In codice è già un `Button` con `kind`.

---

## File Figma

Pagina [`Schermate`](https://www.figma.com/design/MAiPWb7RDOpLfy7fiCC0ui/Communia-%E2%80%94-sistema-visivo--Copy-?node-id=0-1) `0:1`. Pagina `Prototipo` non toccata. `Pagine · 10 Introduzione` resta a x 7243 y 506 (solo stili Type sui testi già a 13/16/22/28, layout invariato).

| Sezione | nodeId |
| --- | --- |
| `A · Atomi` | `2087:2303` |
| `B · Molecole` | `2087:2304` |
| `C · Organismi` | `2087:2305` |
| `D · Template` | `2087:2306` |

Pagine: `01 Ingresso` `2014:1964` … `09 Scambi` `2014:1985`; `10 Introduzione` `2061:2103`.

### Pagine su istanze (01–09)

- **Bacheca:** riga Scambi = `CompletedExchangesRow` (6 istanze); chip a 4 = `ChoiceGroup` (12 istanze); card = `NoticeCard`; hero = `Hero/*`; tab = `Chrome/TabBar` con istanze `TabItem`.
- **Sidebar:** voci = istanze `SideNavItem` / `SideNavItem/Idle` dentro `Chrome/Sidebar`.
- **Porta / onboarding:** `Button/Primary`, `Field`, `Logo/Esteso`; testi su `Type/*`.
- Righe chip da 3/5/6 restano istanze `Chip` / `Chip/Idle` (non `ChoiceGroup` da 4).
- `Chrome/HeaderPaper`: master in C, 0 istanze in pagina (l’hero porta già il titolo).

### Tolta da A

- Frame `Generated Image` `1:2`, `1:3` (hidden).
- `Icon/Chat` `1:28`, `Icon/User` `1:36`, `Icon/Bell` `1:40` (0 istanze; non sono nelle 4 tab).

Non cancellati: `TabItem`, `SideNavItem`, `ChoiceGroup`, `CompletedExchangesRow`, `HeaderPaper`, varianti `Hero` (incluso `Hero/Desktop` Collapsed `29:1538`), Illu/foto, loghi, Introduzione, Prototipo. I testi «profilo di prova» nel body della porta restano copy della spec visiva.

---

## Per skill design e frontend

- `Type/*` sono atomi: stili + componenti in `A · Atomi`; Inter UI, PT Serif solo display; fill su `leafInk` / `leafText` / `bark` dove il colore è fisso.
- Path codice: `src/ui/atoms|molecules|organisms|templates/`; `app/` solo rotte.
- Code Connect nel file Figma solo dopo upgrade del piano a Org/Enterprise; fino ad allora il mapping è la tabella di questa spec.
- Una sola spec per i pezzi: questa. Telaio in visiva; voci e disco in navigazione.
- Figma A–D sono i master; le pagine `01`–`09` usano **istanze**, non copie staccate.

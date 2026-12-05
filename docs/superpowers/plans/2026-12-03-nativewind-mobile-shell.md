# NativeWind Mobile Shell Implementation Plan

> **Non è il contratto di ciò che si vede.** Il chrome di questo piano (colonna da 430px, cinque tab, campanella, enciclopedia dal profilo) è superato. Valgono `docs/superpowers/specs/2026-12-03-visual-system-design.md` e `docs/superpowers/specs/2026-12-04-navigazione-menu-design.md`. Qui resta il resoconto di come è entrato NativeWind 4.

> **For agentic workers:** questo piano non va rieseguito. La spec che citava (`2026-12-03-nativewind-mobile-shell-design.md`) è stata tolta.

**Goal:** Communia usa NativeWind 4 e un chrome da telefono (header, colonna, tab), con la palette Organic Biophilic e gli stessi flussi.

**Architecture:** Token colori in Tailwind + `theme.ts` ridotto per mappa. Primitive e Shell in `src/ui` con `className`. Schermate in `app/` solo composizione. Niente `StyleSheet` di layout e niente `organicCss`.

**Tech Stack:** Expo SDK 58, NativeWind 4.2.7, Tailwind CSS ^3.4.17, Expo Router, React Native Web.

**Spec originale:** tolta. Il contratto visivo è in `docs/superpowers/specs/README.md`.

## Global Constraints

- NativeWind **4.2.7** + Tailwind **^3.4.17** (non v5 / Tailwind 4).
- Rotte in `app/`. Testi italiani. Nessun cambio a `src/data` / `src/domain`.
- Colori: linen `#F5F5DC`, forest `#228B22`, bark `#8B4513`, sky `#87CEEB`, olive `#6B8E23`, goldenrod `#DAA520`, leafInk `#14532D`, leafText `#166534`; card `rgba(34,139,34,0.1)`, cardEarth `rgba(139,69,19,0.1)`, skyWash `rgba(135,206,235,0.45)`, leafWash `rgba(34,139,34,0.14)`, note `rgba(218,165,32,0.28)`.
- Dorato solo su disco luogo e pin mappa.
- Georgia solo sul wordmark «Communia»; resto `system-ui`.
- Non committare (l’utente non l’ha chiesto).
- Verifica: `npx tsc --noEmit` e `npx expo lint`. Peer nativi con `npx expo install`.

## Review Focus

- Porta/onboarding/404 senza tab bar — Task 3 (`Page` guest vs `Shell`).
- `/avvisi` e `/enciclopedia*` con tab visibili e **nessuna** voce accesa — Task 3 (`tabActive`).
- `/nuovo`, `/annuncio/*`, `/concludi`, `/scambio-concluso` accendono Bacheca — Task 3.
- Web largo: colonna max 430px centrata, non 760 — Task 2 (`PhoneFrame`).
- Mappa: `theme` hex su pin, `className` solo sul contenitore — Task 4.

---

### Task 1: NativeWind 4 sul progetto

**Files:**
- Create: `babel.config.js`, `metro.config.js`, `global.css`, `nativewind-env.d.ts`, `tailwind.config.js`
- Modify: `package.json`, `app/_layout.tsx`, `app/+html.tsx`, `tsconfig.json`
- Delete: `src/ui/organicCss.ts`

**Interfaces:**
- Consumes: niente
- Produces: `className` tipizzato su `View`/`Text`; CSS importato da `app/_layout.tsx`; `withNativeWind(config, { input: './global.css' })`

- [ ] **Step 1: Installare**

```bash
npm install nativewind@4.2.7
npm install --save-dev tailwindcss@^3.4.17 prettier-plugin-tailwindcss@^0.5.11
npx expo install react-native-reanimated react-native-safe-area-context
```

Non aggiungere NativeWind 5 né `react-native-css`. Reanimated/Worklets già presenti: lascia le versioni che `expo install` sceglie per SDK 58.

- [ ] **Step 2: Config**

`babel.config.js`: presets `["babel-preset-expo", { jsxImportSource: "nativewind" }]` e `"nativewind/babel"`.

`metro.config.js`: `withNativeWind(getDefaultConfig(__dirname), { input: './global.css' })`.

`global.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

`tailwind.config.js`: `presets: [require('nativewind/preset')]`, `content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}']`, `theme.extend.colors` con i valori della spec (nomi: `linen`, `forest`, `bark`, `sky`, `olive`, `goldenrod`, `leafInk`, `leafText`, `card`, `cardEarth`, `skyWash`, `leafWash`, `note`). `theme.extend.fontFamily.display: ['Georgia', '"Times New Roman"', 'serif']`.

`nativewind-env.d.ts`: `/// <reference types="nativewind/types" />`

`tsconfig.json` `include`: aggiungere `"nativewind-env.d.ts"`.

- [ ] **Step 3: Togliere organicCss**

`app/_layout.tsx`: `import '../global.css'`; rimuovere `organicCss` e l’effetto `document`. `app/+html.tsx`: togliere lo `<style id="communia-organic">`. Cancellare `src/ui/organicCss.ts`.

- [ ] **Step 4: Verificare**

Run: `npx tsc --noEmit`  
Expected: exit 0 (o solo errori preesistenti non introdotti qui). Metro deve risolvere `nativewind/metro`.

---

### Task 2: Token, classi condivise, primitive

**Files:**
- Create: `src/ui/classes.ts`
- Modify: `src/ui/theme.ts`, `src/ui/ui.tsx`
- Test: nessuno (prototipo senza runner); typecheck è il gate

**Interfaces:**
- Consumes: colori Tailwind Task 1
- Produces:
  - `theme` in `src/ui/theme.ts`: stesso oggetto colori di oggi **senza** `styles`, `display`, `body` font exports usati dalle schermate. Resta `fade` se serve ai pin. Resta `theme.shadow`, `theme.forestEdge`, `theme.white`, `theme.wave` solo se un file mappa li usa; se `wave` / `waveAlpha` non servono più, toglierli.
  - `classes` in `src/ui/classes.ts` (stringhe fisse):
    - `h1`: `'mb-2 font-sans text-3xl leading-9 text-leafInk'`
    - `lead`: `'mb-4 font-sans text-lg leading-7 text-leafText'`
    - `body`: `'mb-3 font-sans text-lg leading-7 text-leafText'`
    - `meta`: `'mb-1 font-sans text-base font-bold leading-6 text-bark'`
    - `muted`: `'font-sans text-base leading-6 text-bark'`
    - `section`: `'mb-2 mt-2 font-sans text-xl leading-6 text-leafInk'`
    - `card`: `'mb-3 rounded-3xl bg-card p-6'`
    - `cardEarth`: `'mb-3 rounded-3xl bg-cardEarth p-6'`
    - `cardTitle`: `'mb-1.5 font-sans text-xl leading-6 text-leafInk'`
    - `metric`: `'font-sans text-5xl leading-tight text-leafInk'`
    - `metricWord`: `'mb-3 font-sans text-lg leading-6 text-leafText'`
    - `ok`: `'mb-3 font-sans text-lg leading-6 text-leafText'`
    - `row`: `'mb-4 flex-row flex-wrap gap-3'`
    - `stat`: `'min-w-[140px] flex-grow rounded-3xl bg-card p-6'`
    - `statEarth`: `'min-w-[140px] flex-grow rounded-3xl bg-cardEarth p-6'`
    - `statNumber`: `'font-sans text-3xl leading-9 text-leafInk'`
  - `PhoneFrame({ children, footer? })`: `View` `flex-1 bg-olive/20`; colonna `w-full max-w-[430px] flex-1 self-center bg-linen overflow-hidden`; su nativo l’alone oliva può essere `bg-linen` full screen con la stessa colonna.
  - `Page`: `PhoneFrame` + `ScrollView` `flex-1` + padding `px-5 pt-7 pb-16`. Niente blob, niente `Wave`.
  - `Brand`: wordmark `font-display text-3xl text-leafInk`; disco `h-3.5 w-3.5 rounded-full bg-goldenrod`; luogo `text-lg text-bark`.
  - `Button`: primary `rounded-full bg-forest px-8 py-4` + testo bianco; secondary bordo `border-2 border-leafText` testo `text-leafText`; pressed `bg-leafText` e testo bianco. Tieni `testID` `organic-button` / `organic-button-outline` / `organic-button-label`.
  - `Field`, `ChoiceGroup`, `Note`, `TextLink`: stesse forme di oggi (input bordo 2 `border-forest` raggio 16, chip, nota `bg-note`). `placeholderTextColor={theme.bark}`.
  - Non esportare `Wave`.

- [ ] **Step 1: Riscrivere `theme.ts`** — solo `theme` (+ `fade` se serve). Zero `StyleSheet`.

- [ ] **Step 2: Aggiungere `classes.ts` e aggiornare `ui.tsx`** come sopra.

- [ ] **Step 3:** `npx tsc --noEmit` fallirà sulle schermate che importano `styles` / `Wave` — atteso. Non toccare ancora `app/` tranne se `_layout` è già a posto.

---

### Task 3: Header, tab, Shell

**Files:**
- Create: `src/ui/tabs.ts`, `src/ui/AppHeader.tsx`, `src/ui/TabBar.tsx`
- Modify: `src/ui/Shell.tsx`

**Interfaces:**
- Consumes: `PhoneFrame`, `Brand`, `theme` / `classes`
- Produces:
  - `export const tabs = [{ href: '/bacheca', label: 'Bacheca' }, { href: '/mappa', label: 'Mappa' }, { href: '/chat', label: 'Chat' }, { href: '/calendario', label: 'Calendario' }, { href: '/profilo', label: 'Profilo' }] as const`
  - `export type TabHref = (typeof tabs)[number]['href']`
  - `export function tabActive(pathname: string, href: TabHref): boolean` con questa tabella:

| href | true quando pathname |
|---|---|
| `/bacheca` | `=== '/bacheca'` o inizia con `/annuncio` o `=== '/nuovo'` o `=== '/scambio-concluso'` o `=== '/concludi'` |
| `/mappa` | `=== '/mappa'` |
| `/chat` | `=== '/chat'` o inizia con `/chat/` |
| `/calendario` | `=== '/calendario'` o `=== '/evento-nuovo'` |
| `/profilo` | `=== '/profilo'` o `=== '/invita'` |

  `/avvisi`, `/enciclopedia`, `/enciclopedia/:id` → tutte false.

  - `AppHeader({ unread }: { unread: number })`: riga `Brand` a sinistra, `Link` `/avvisi` a destra con accessibilità «Avvisi» e, se `unread > 0`, il numero. Niente icona se il testo basta (`Avvisi` o `Avvisi (n)`).
  - `TabBar({ pathname }: { pathname: string })`: cinque `Link`, etichette italiane, attivo `bg-leafWash font-bold text-leafInk` senza underline, inattivo `text-leafText`. Barra `border-t border-forest/20 bg-linen px-2 py-2`.
  - `Shell`: se `!ready` → `View className="flex-1 bg-linen"`; se `!me` → `Redirect href="/"`. Altrimenti `PhoneFrame` con `AppHeader`, riga stato `px-5 pb-2 text-base text-bark` (stesso testo banner di oggi: `remoteNote` oppure i tre rami supabase / example / locale), `ScrollView` children, `footer={<TabBar pathname={pathname} />}`. Niente `Wave`, niente nav a sette link, niente `styles.banner`.

- [ ] **Step 1: Implementare `tabActive` e `tabs` in `src/ui/tabs.ts`.**

- [ ] **Step 2: `AppHeader`, `TabBar`, `Shell`.** `PhoneFrame` deve accettare `footer` così la tab bar resta fuori dallo scroll.

- [ ] **Step 3:** `npx tsc --noEmit` — errori residui solo su `styles` nelle schermate `app/` e mappa.

---

### Task 4: Schermate e mappa

**Files:**
- Modify: ogni file in `app/` che importa `styles` o `Wave`; `src/ui/CommunityMap.tsx`; `src/ui/CommunityMap.web.tsx`; `app/profilo.tsx` (link Enciclopedia)

**Interfaces:**
- Consumes: `classes`, `Page`, `Shell`, `theme` (solo hex: placeholder, pin, fill Leaflet)
- Produces: nessuna esportazione nuova. Sostituzioni:
  - `styles.X` → `className={classes.X}` (o `classes.card` sul `Pressable` card).
  - `style={[styles.message, mine ? null : styles.messageEarth]}` → `className={mine ? 'mb-2.5 self-end rounded-2xl bg-leafWash p-4' : 'mb-2.5 self-start rounded-2xl bg-cardEarth p-4'}`.
  - Mappa web: contenitore `className="h-[420px] w-full overflow-hidden rounded-3xl border-2 border-forest/35 bg-skyWash"`; pin restano `theme.forest` / `theme.goldenrod` / `theme.white`.
  - Mappa nativa: card `classes.card` + testi `classes.body` / `classes.muted`.
  - Porta, onboarding, 404: `Page` (no Shell). Onboarding: togliere `Wave`.
  - `app/profilo.tsx`: dopo «Invita una persona» aggiungere `<TextLink href="/enciclopedia">Enciclopedia</TextLink>`.
  - Chat `[id]`: composer nel flusso scrollato va bene se resta sopra la tab (Shell già ha footer fisso). Non reintrodurre `styles`.
  - Zero import di `styles` nel repo a fine task (`rg "styles" --glob '*.tsx'` vuoto tranne se una variabile locale).

- [ ] **Step 1: Convertire `app/index.tsx`, `app/onboarding.tsx`, `app/+not-found.tsx`.**

- [ ] **Step 2: Convertire tutte le schermate `Shell` e i due `CommunityMap`.** Aggiungere il link Enciclopedia sul profilo.

- [ ] **Step 3:** `npx tsc --noEmit` exit 0. `npx expo lint` exit 0.

---

### Task 5: Docs

**Files:**
- Modify: `README.md`, `ARCHITECTURE.md`

**Interfaces:**
- Consumes: comportamento Task 2–4
- Produces: docs allineati, niente layer nuovi inventati

- [ ] **Step 1: README** — al posto di «Design Organic Biophilic… fondo lino…» scrivere: NativeWind (Tailwind), chrome da app (colonna, header, tab), palette lino/bosco/terra invariata, dorato solo su segni e pin.

- [ ] **Step 2: ARCHITECTURE.md** — in Presentazione: schermate in `app/`, primitive e Shell in `src/ui` con NativeWind; `theme.ts` solo token per mappa/pin.

- [ ] **Step 3:** `npx tsc --noEmit` e `npx expo lint` ancora exit 0.

---

## Execution notes

Tab bar: etichette testo, non icone (scelta del piano). Ombra bottoni: `shadow-lg shadow-forest/30` su web se NativeWind la accetta, altrimenti niente elevation. Non spezzare `ui.tsx` a meno che superi ~200 righe dopo il footer.

# Communia: NativeWind e chrome da app

Data: 3 dicembre 2026

## Intent

Rifare la gestione degli stili e il telaio visibile dell’app. Oggi un `StyleSheet` unico e un CSS iniettato via `testID` tengono insieme Organic Biophilic. Si passa a classi Tailwind (NativeWind) e a un layout da telefono, nello spirito di [Tailwind CSS Mobile App Design](https://www.creative-tim.com/twcomponents/component/tailwind-css-mobile-app-design) (colonna, header, card, tab), senza copiarne i colori né i flussi Communia (invito, bacheca, scambi).

## Perché

Scrivere `style={styles.card}` da un file da 400 righe rende ogni schermata opaca e rende costoso cambiare un bottone. Il riferimento visivo è un’app mobile: colonna stretta, header, card, tab in basso. Communia resta un prototipo Expo (web + nativo), quindi Tailwind sul web puro non basta.

## Goals

- Stili sulle schermate e sui componenti UI tramite `className`.
- Palette Organic Biophilic invariata (lino, bosco, terra, cielo; dorato solo su pin e disco del luogo).
- Chrome da app: colonna tipo telefono sul web, header, tab bar in basso.
- Stessi testi italiani, stesse rotte, stessa logica in `src/data` e `src/domain`.

## Non-goals

- NativeWind 5 / Tailwind 4 (RC).
- Cambiare autenticazione, store, mappa, Supabase.
- Icone custom o libreria di icone se `expo-symbols` basta.
- Dark mode.

## Anti-goals

- Due sistemi di stile (Tailwind sul web e `StyleSheet` sulle stesse superfici).
- Palette indaco/slate del demo Creative Tim.
- Tab bar con tutti e sette i link attuali: su telefono non ci stanno.

## Vincoli

- Expo SDK 58, React Native 0.88, `app/` per le rotte (non `src/app/`).
- NativeWind **4.2.7** + Tailwind CSS **^3.4.17** + preset Babel + `withNativeWind` su Metro. `app.json` ha già `"web": { "bundler": "metro" }`.
- Installare peer con `npx expo install` dove tocca moduli nativi; Reanimated e Worklets ci sono già.
- Interfaccia in italiano.
- Mappa e pin continuano a usare colori esadecimali (Leaflet / OSM), non classi Tailwind.

## Approaches

1. **NativeWind 4 + chrome da app, token Communia** — scelta. Un sistema, look da telefono, identità conservata.
2. NativeWind 4 + palette del demo (bianco / indaco) — scartata: tradisce la guida.
3. Tailwind solo web — scartata: due sistemi.

## Come si vede

Sul web lo schermo è un rettangolo centrato (~390–430px) su fondo lino; sui lati larghi un alone verde oliva molto tenue, non il blob attuale. Dentro:

```
[ Communia          🔔 Avvisi ]
[ titolo schermata            ]
[ contenuto a card            ]
[ Bacheca Mappa Chat Calendario Profilo ]
```

- Header fisso: wordmark, luogo in piccolo, campanella verso `/avvisi` con numero se ci sono non letti.
- Sotto l’header, una riga `muted` (non lo striscione cielo attuale) con `remoteNote` o il testo su dispositivo / Supabase / prova. Stesso contenuto di oggi, meno ingombro.
- Tab in basso (cinque): Bacheca, Mappa, Chat, Calendario, Profilo. La voce attiva è riempita `leafWash`, le altre testo bosco.
- Enciclopedia non sta in tab: una riga/link nella schermata Profilo. Nessun ingresso nuovo in bacheca.
- Card bianche/lino con raggio largo, ombra verde, padding interno; bottoni pillola `forest` / outline `leafText`.
- Blob e onda SVG spariscono.
- Georgia resta solo sul wordmark «Communia»; titoli e corpo sono `system-ui`.
- Porta (`/`) e onboarding: stessa colonna telefono, senza header autenticato e senza tab.
- Tutte le altre rotte loggate usano `Shell` con header + tab. Sulle schermate figlie la tab del genitore resta accesa (`/nuovo` e `/annuncio/*` → Bacheca; `/evento-nuovo` → Calendario; `/invita` → Profilo; `/chat/[id]` → Chat). `/avvisi` e `/enciclopedia*` tengono le tab ma nessuna voce evidenziata. `/scambio-concluso` e `/concludi` come oggi sotto Shell, tab Bacheca.
- Chat thread: bolle, non card da documento; input in basso sopra la tab bar.

## Parti del come

**Token.** `tailwind.config.js` estende i colori con i valori di oggi (`linen`, `forest`, `bark`, `olive`, `goldenrod`, `leafInk`, `leafText`, `card`, `cardEarth`, `skyWash`, `leafWash`, `note`). `src/ui/theme.ts` resta un oggetto colori piccolo per mappa e `placeholderTextColor`; via l’oggetto `styles`.

**File NativeWind.** `global.css` (`@tailwind` base/components/utilities), import in `app/_layout.tsx`. `babel.config.js` con `jsxImportSource: nativewind` e preset `nativewind/babel`. `metro.config.js` con `withNativeWind(..., { input: './global.css' })`. `nativewind-env.d.ts`.

**Componenti.** `Page`, `Brand`, `Button`, `Field`, `ChoiceGroup`, `Note`, `TextLink` passano a `className`. Si aggiungono `AppHeader` e `TabBar` in `src/ui`. `Shell` diventa colonna + header + scroll + tab; niente `Wave`. Si cancella `src/ui/organicCss.ts` e lo `<style>` in `app/+html.tsx` / `_layout.tsx`.

**Schermate.** Ogni file in `app/` toglie `styles.*` e usa componenti + classi. Nessun cambio di casi d’uso.

**Docs.** README: NativeWind, chrome da app, colori invariati. `ARCHITECTURE.md`: presentazione usa NativeWind; token e pin restano in `theme.ts`.

## Lasciato al builder

- Etichette corte vs icone+etichetta nella tab bar (purché restino comprensibili in italiano).
- Ombra esatta (`shadow` CSS su web vs elevation nativa).
- Spezzare `ui.tsx` se cresce.
- Test visivo su web a 8081; nativo solo se l’ambiente lo permette.

## Chiamate mie (non concordate a voce)

- Cinque tab, Avvisi in header, Enciclopedia solo da Profilo.
- Colonna telefono sul web, non più `maxWidth: 760`.
- Via blob e onda.
- Serif solo sul wordmark; titoli e numeri grandi in `system-ui`.
- NativeWind 4.2.7, non v5.
- Banner stato: una riga muted sotto l’header, stesso testo di oggi.
- Tab bar su tutte le rotte loggate; evidenziazione come sopra.

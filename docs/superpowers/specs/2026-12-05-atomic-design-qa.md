# QA: gerarchia Atomic Design (Carta e collina)

Data: 5 dicembre 2026  
Ri-ispezione: stessa data, dopo rimozione copy di prova dal profilo.  
Ruolo: QA (nessuna modifica al codice di prodotto)  
Spec: [`2026-12-05-atomic-design.md`](2026-12-05-atomic-design.md), [`2026-12-03-visual-system-design.md`](2026-12-03-visual-system-design.md), [`2026-12-04-navigazione-menu-design.md`](2026-12-04-navigazione-menu-design.md)

## Esito

**Pass, con uno scostamento consapevole fuori perimetro.** Lint e typecheck passano. Percorso principale, vuoto, errore, invito e copy di prova rispettano le spec di questa passata.

La foto del profilo (azioni `Scegli una foto` / `Cambia foto` / `Togli la foto`) **non è un fail che blocca** il refactor atomic: l’orchestratore la differisce, manca il campo in dominio.

Nessun test automatico eseguito: il progetto non ha un runner.

---

## Comandi

Eseguiti da `/Users/pasqualemerolle/Developer/Communia` in questa ri-ispezione.

| Comando | Esito |
| --- | --- |
| `npx expo lint` | exit 0. Nessun errore o warning segnalato (solo avvisi npm `Unknown env config "devdir"`). |
| `npx tsc --noEmit` | exit 0. Nessun errore TypeScript. |

Non ho dichiarato verde un controllo non eseguito.

### Runner di test

`package.json` non ha script `test`. Non ci sono file `*.test.*` / `*.spec.*`, né `jest.config.*`. Dipendenze: niente `jest`, `jest-expo`, Vitest.

Documentazione Expo SDK 58 (`https://docs.expo.dev/develop/unit-testing.md`): il runner ufficiale è **Jest 30 + `jest-expo`**, da installare. Non è già nel prototipo. **Nessun test aggiunto.** Verifica: ispezione statica + lint + tsc.

---

## Casi

### Percorso principale — pass

| Caso | Esito | Dove |
| --- | --- | --- |
| Porta: codice → `/onboarding?codice=` | pass | `app/index.tsx`: trim, poi `router.push`; testi spec visiva (`Questa comunità è su invito`, `Entra con l’invito`, `Ho già un link`) |
| Porta: già dentro → `/bacheca` | pass | `Redirect` se `me` |
| Bacheca: riga `Scambi conclusi` in cima | pass | `CompletedExchangesRow` prima di conteggio, cerca, chip, feed; titolo `leafInk`, meta `bark`, fondo `leafWash`, raggio 14; `{n} nella comunità` / `Nessuno, per ora`; a11y spec |
| Tab Bacheca / Mappa / Calendario / Enciclopedia | pass | `sections` in quest’ordine; `TabBar` e `Sidebar`; Chat e Profilo assenti |
| Menu persona: Profilo / Avvisi / Messaggi | pass | `UserMenuButton`; a11y `Il tuo menu` / `{n} avvisi non letti`; badge `goldenrod` se unread > 0; `/chat` accende Messaggi; `/invita` nessuna voce |
| Tab attiva (tabella navigazione) | pass | `activeSection`: menu (`/profilo`, `/avvisi`, `/chat`, `/chat/[id]`, `/invita`) → nessuna; figlie bacheca / calendario / enciclopedia come da spec |
| Template porta / onboarding | pass | `GuestTemplate` + foto Savigno / SAV_07 |
| Template dentro l’app | pass | tutte le rotte elencate usano `AppTemplate` |
| 404 | pass | `+not-found.tsx`: `AppTemplate` se dentro (`Bacheca`), `GuestTemplate` se fuori (`Ingresso`); titolo `Questa pagina non c’è.` |
| Profilo: copy di prova | **pass** | Ri-ispezione `app/profilo.tsx`: niente `Entra come`, niente `Ripristina i dati di esempio`, niente «profilo di esempio», niente `enterAs` / `reset`. Restano `Invita una persona`, avatar iniziale 72px, `Esci`. |
| Porta: copy «prova» consentita | pass | Unica occorrenza in `app/`: `Non c’è un’iscrizione aperta né un profilo di prova.` (testo spec visiva). |

### Vuoto — pass (testi presenti)

| Caso | Esito | Testo |
| --- | --- | --- |
| Bacheca vuota | pass | riga Scambi conclusi resta; `La bacheca è vuota. Metti il primo annuncio.` |
| Bacheca filtri | pass | `Nessun annuncio con questi filtri.` · `Togli i filtri` |
| Avvisi vuoti | pass | lead `Messaggi, scambi conclusi e eventi…`; `Nessun avviso.` (titolo `Avvisi` sull’hero) |
| Chat vuota | pass | `Non hai ancora messaggi. Si scrive a partire da un annuncio.` |
| Scambi n = 0 | pass | meta `Nessuno, per ora` |
| Elenco personale profilo vuoto | pass | `Ancora nessuno. Un messaggio non entra in questo elenco.` + chiarimento spec |

Con i seed, bacheca e avvisi/chat possono non essere vuoti a runtime: il ramo di codice c’è.

### Errore — pass

| Caso | Esito | Testo |
| --- | --- | --- |
| Porta, codice vuoto su conferma | pass | `Manca il codice. Chiedilo a chi è già dentro.` su `Note` (fondo `note`) |

### Invito — pass

| Caso | Esito | Testo |
| --- | --- | --- |
| Onboarding senza codice | pass | `Manca l’invito` · `Torna all’ingresso` |
| Codice non valido | pass | `Questo invito non è valido` · `Torna all’ingresso` |
| Già dentro | pass | `Sei già dentro` · `Sei {nome}…` · `Esci` |
| Valido | pass | `Entra con un invito` · lead con nome/luogo · `Entra in Communia` |

---

## Controlli chiesti in particolare

| Controllo | Esito |
| --- | --- |
| `app/` senza atomi condivisi oltre le pagine | pass. Solo rotte, `_layout.tsx`, `+html.tsx`, `+not-found.tsx`. Helper locali non esportati (`Bacheca`, `EventCard`, …). Nessun atomo/molecola/organismo/template definito in `app/`. |
| Niente `src/ui/ui.tsx` | pass. File assente. |
| Niente `PhoneFrame` | pass. Nessun riferimento. |
| Niente `Shell` a cinque tab | pass. Sostituito da `AppTemplate` + `TabBar` / `Sidebar` a quattro voci. |
| Niente `AppHeader` con Avvisi | pass. File assente. `HeaderPaper` esiste ma è uno stub `Title`, senza campanella. |
| Chat e Profilo non sono tab | pass. |
| `enterTrial` non è in UI | pass. Resta in `src/data/store.tsx` (consentito: compito backend). Nessun import/chiamata da `app/` o `src/ui/`. |
| Niente `/introduzione` | pass. Nessuna rotta, nessun file `app/introduzione`. |
| Niente bottone/chip «Prova» / «Apri il profilo di prova» | **pass.** Porta: copy spec visiva. Profilo: nessuna copy di prova, nessun `Entra come`, nessun ripristino dati di esempio. |
| Token Tailwind = collezione Communia | pass. `tailwind.config.js`: `linen` `#F4EFE2`, `paper` `#FFFEF6`, `forest` `#1F6B32`, `bark` `#8B4513`, `olive` `#6B8E23`, `sky` `#87CEEB`, `goldenrod` `#DAA520`, `leafInk` `#12351F`, `leafText` `#2A4A32`, `mist` `#E4DDD0`, `leafWash` `#E6F0E4`, `cardEarth` `#F3E6D8`, `note` `#F6E7B8`, `sidebar` `#F7F1E4`; `lg` = 1024. `goldenrod` in UI solo su pin, `PlaceDisc`, badge avvisi. `Button/Primary` è `bg-forest`. |
| 404, porta, onboarding: template giusti | pass. |
| Cartelle `src/ui/atoms\|molecules\|organisms\|templates/` | pass. `GuestTemplate` / `AppTemplate` presenti. |
| Breakpoint hero / paper / quattro sezioni | pass. Hero mobile 196 → 64 allo scroll; desktop 200; FullBleed sulla porta; contenuto `bg-paper`; sidebar 248, `Invita un vicino`. |

---

## Scostamenti dalla spec

### 1. Foto del profilo — scostamento consapevole, **fuori perimetro**

Spec `2026-12-04-navigazione-menu-design.md`: sotto il disco 72px, `Scegli una foto` / `Cambia foto` / `Togli la foto`; con foto il disco si riempie; salvataggio `Salvataggio…`; errore `Non siamo riusciti a salvare la foto. Riprova.`

In `app/profilo.tsx` + `Avatar`: c’è il disco `cardEarth` con iniziale (stato senza foto, parziale). Mancano azioni, stato con foto, salvataggio, errore. `Avatar` non accetta un’immagine.

**Non blocca questa passata.** L’orchestratore differisce: in dominio non c’è il campo. Serve un compito dominio/backend prima della UI.

### 2. Inventario / visiva — note, non bloccanti

| Punto | Spec | Codice |
| --- | --- | --- |
| `Chrome/HeaderPaper` | organismo usato sul foglio (`Inserisci un annuncio`, `Marmellata di fichi`, …) | stub in `src/ui/organisms/HeaderPaper.tsx`, **mai usato**. I titoli di scheda vanno sull’hero (`titleFor`). |
| `userMenuButton` chiuso | molecola; aperto = organismo; un componente, due varianti | un solo `UserMenuButton` in `organisms/` (accettabile come un pezzo, manca la cartella molecola) |
| `theme.ts` | solo pin/mappa in esadecimale (`goldenrod`, `sky`) | `forest`, `white`, `bark`; manca `sky` |
| Bacheca primo load | tre skeleton `paper` | assenti; si aspetta `ready` e si mostra il feed |
| `NoticeCard` | in prodotto fascia tinta se manca l’immagine | sempre `Illu/Orto` (`savigno2`) |
| Tab | pittogramma `Logo/Communia` per identità piccola | le voci usano `Glyph` (segni sezione), non il cuore-braccia |

`enterTrial` nello store non è uno scostamento UI.

---

## Cartelle e rotte (ispezione)

Presenti: atomi (Button, FieldBox, Chip, TextLink, Note, PlaceDisc, Pin, Label, Title, Body, Meta, LogoMark / Esteso / White, Avatar), molecole (Field, ChoiceGroup, Brand, CompletedExchangesRow, TabItem, SidebarItem, ChatRow, ListRow), organismi (Hero mobile/desktop/FullBleed, TabBar, Sidebar, UserMenuButton, NoticeCard, GuestPanel, DataBanner), template Guest/App.

Rotte `app/` allineate alla tabella pagine. `+html.tsx` e `_layout.tsx` sono telaio Expo, non pezzi Atomic.

---

## Cosa non ho fatto

- Non ho aggiunto Jest/`jest-expo` (non era nel progetto).
- Non ho modificato `app/`, `src/ui/` di prodotto, `src/data/`, schema, pipeline.
- Non ho eseguito l’app su dispositivo o web: i casi sono ispezione statica dei testi, delle rotte e dei template.
- Non ho trattato la foto profilo come fail di questa passata (decisione orchestratore).

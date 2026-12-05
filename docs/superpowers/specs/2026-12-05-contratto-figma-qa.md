# QA: contratto Figma (foto, enciclopedia, ingresso)

Data: 5 dicembre 2026  
Ruolo: QA (nessuna modifica al codice di prodotto)  
Spec: [`2026-12-05-frontend-contratto.md`](2026-12-05-frontend-contratto.md), [`2026-12-04-navigazione-menu-design.md`](2026-12-04-navigazione-menu-design.md) (Foto del profilo), [`2026-12-05-backend-contratto.md`](2026-12-05-backend-contratto.md)

## Esito

**Pass.** I sette punti richiesti passano. Lint e typecheck passano. Nessuno scarto.

`/introduzione` non c’è in `app/`: non è un fail di questo compito. `/evento-nuovo` c’è (`app/evento-nuovo.tsx`): non è un fail né in presenza né in assenza.

Nessun test automatico: il progetto non ha un runner. Verifica per ispezione statica.

## Comandi

Eseguiti da `/Users/pasqualemerolle/Developer/Communia`.

| Comando | Esito |
| --- | --- |
| `npx expo lint` | exit 0. Nessun errore o warning di lint (solo avvisi npm `Unknown env config "devdir"`). |
| `npx tsc --noEmit` | exit 0. Nessun errore TypeScript. |

Non ho dichiarato verde un controllo non eseguito. Nessun test aggiunto.

## Casi

### 1. Profilo, foto — pass

| Caso | Esito | Dove |
| --- | --- | --- |
| Disco 72 | pass | `app/profilo.tsx`: `Avatar` con `size={72}` e `photo={me.photo}` |
| Iniziale se manca la foto | pass | `src/ui/atoms/Avatar.tsx`: stringa vuota → prima lettera del nome, maiuscola, su `cardEarth` / `leafInk`. Con foto, solo l’immagine, niente iniziale sopra |
| `Scegli una foto` / `Cambia foto` / `Togli la foto` | pass | Senza foto la prima; con foto le altre due |
| `Salvataggio…` | pass | Mentre `savingPhoto`: il disco resta `me.photo`, `dimmed`, e sotto c’è `Salvataggio…` al posto delle azioni |
| Errore | pass | `Note`: `Non siamo riusciti a salvare la foto. Riprova.` se il foglio o la scrittura falliscono e il salvataggio è finito |
| Foglio di sistema | pass | iOS `ActionSheetIOS` (Libreria / Fotocamera); Android `Alert`; web libreria |

### 2. Menu e schermate senza volto — pass

| Caso | Esito | Dove |
| --- | --- | --- |
| Disco del menu 32, stessa foto | pass | `UserMenuButton` `size={32}`; `AppTemplate` passa `photo={me.photo}`, lo stesso campo del profilo |
| Chat | pass | `ChatRow` riceve solo il nome: iniziale, niente `photo`. Il thread è testo |
| Bacheca | pass | `NoticeCard`: paesaggio `photos.savigno2` e `PlaceDisc`. Nessun volto |
| Mappa | pass | `MapPin` è nome, luogo e coordinate. Sul web, `circleMarker` con tooltip nome · luogo |

Il menu, se la persona ha una foto, la mostra anche su chat, bacheca e mappa: è lo stesso disco. Il volto non entra nel contenuto di quelle tre schermate.

### 3. Enciclopedia — pass

| Caso | Esito | Dove |
| --- | --- | --- |
| Elenco | pass | `app/enciclopedia/index.tsx` legge `board.encyclopedia` |
| Voce | pass | `app/enciclopedia/[id].tsx` cerca in `board.encyclopedia`. Se manca: `Questa scheda non c’è` |
| Niente import del diario nelle schermate | pass | Le due rotte non importano `src/domain/seed.ts`. Il seme entra nello stato persistito da `hydrate` / `seedBoard` nello store, come da contratto dati |

### 4. Ingresso — pass

| Caso | Esito | Dove |
| --- | --- | --- |
| `enterTrial` e `enterAs` fuori dallo store | pass | Nessuna occorrenza in `*.ts` / `*.tsx`. `CommunityApi` espone `join` |
| Ingresso con un codice | pass | `app/onboarding.tsx` chiama `join` con `inviteCode`. `join` crea una persona nuova (`photo` vuota, `introSeen` false, `example` false) e non entra come la persona del seme |
| Codice di prova | pass | `src/domain/seed.ts`: `inviteCode: 'marta-ca-bortolani'` su Marta. Stesso codice in `docs/api/v1.md` e nell’ADR inviti |
| Niente bottone di prova | pass | La porta tiene la frase del file. Nessun «Apri il profilo di prova» |

### 5. `introSeen` — pass

| Caso | Esito | Dove |
| --- | --- | --- |
| Sulla persona | pass | `Person.introSeen`. Colonna `people.intro_seen`. Il seme ce l’ha true; `join` nasce false |
| Solo di sessione nel contratto | pass | `docs/api/v1.md`: `PersonaSessione` aggiunge `introSeen`; `PersonaPubblica` non lo ha. Lo store lo scrive con `markIntroSeen` sulla persona in sessione, solo verso true. `writePhoto` non lo tocca. Nessuna schermata lo mostra |
| Rotta `/introduzione` | non è un fail | Nessun file in `app/` |

### 6. `/evento-nuovo` — non è un fail

È nel contratto frontend. La rotta c’è (`app/evento-nuovo.tsx`). Non è oggetto di questo controllo.

### 7. Lint e typecheck — pass

Vedi la tabella dei comandi. Entrambi exit 0.

## Scostamenti

Nessuno.

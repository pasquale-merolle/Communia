# Architettura

Communia è un prototipo in un solo progetto Expo. Non c'è un server nostro.

## Layer

- **Dominio** (`src/domain`): tipi, etichette, date, distanze, diario e dati di esempio. Nessuna rete e nessuno schermo.
- **Applicazione** (`src/data/store.tsx`): casi d'uso. Entrare, invitare, pubblicare, scrivere, segnare uno scambio concluso, aggiornare reputazione e ore.
- **Infrastruttura** (`src/data/config.ts`, `src/data/remote.ts`): sceglie i dati locali oppure Supabase. Il dominio non importa questa cartella.
- **Presentazione** (`app/`, `src/ui`): schermate Expo Router e componenti NativeWind. `theme.ts` tiene i colori esadecimali per mappa e pin. Le schermate chiamano il contesto, non Supabase.

## Flusso

La porta (`app/index.tsx`) non ha navigazione. Con un profilo, le altre schermate passano da `Shell` (header, tab Bacheca / Mappa / Chat / Calendario / Profilo). Uno scambio conta solo quando qualcuno lo segna concluso: un messaggio crea un avviso, non un numero in più.

La posizione è un punto scelto dalla persona. La distanza mostrata è in linea d'aria.

## Aggiungere una funzione

Una schermata nuova va in `app/`, con i testi in italiano. Se cambia una regola (che cosa conta come scambio, come si calcola un'ora), la regola sta in `src/data/store.tsx` o in `src/domain`, non nel componente. Se cambia un flusso visibile, si aggiorna questo file.

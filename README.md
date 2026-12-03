# Communia

Prototipo per gli scambi non economici intorno a Ca Bortolani, Valsamoggia (BO). Una sola codebase, Expo con React Native Web: si apre nel browser e può andare su Android e iOS.

Interfaccia in italiano. Stili con **NativeWind** (Tailwind): colonna da telefono, header, tab in basso. Palette Organic Biophilic invariata — fondo lino, verde bosco e terra. I testi sono verde scuro, il dorato resta solo su segni e pin.

## Aprire il prototipo

Dalla cartella del progetto:

```bash
cd ~/Developer/Communia
npm run web
```

Poi apri [http://localhost:8081](http://localhost:8081).

Sulla porta si entra con **Apri il profilo di prova** (Marta Ferri). I vicini veri entrano solo con un invito.

## Dati

Senza chiavi, tutto resta su questo dispositivo, nel browser (`localStorage`, chiave `communia-v1`). Dal profilo si può ripristinare l’esempio.

Per usare Supabase, copia `.env.example` in `.env` e metti:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Poi esegui `supabase/schema.sql` nel progetto. L’interruttore è `src/data/config.ts`: se manca una delle due chiavi, l’app non chiama Supabase. L’ingresso resta su invito. Le policy del file SQL sono aperte, da chiudere prima di metterci persone vere.

La mappa usa OpenStreetMap, senza API a pagamento. Il punto lo sceglie la persona. Se la rete non carica le tessere, restano i nomi e le distanze.

## Licenza

Il file `LICENSE` è ancora quello del template Expo. La licenza del progetto non è stata scelta.

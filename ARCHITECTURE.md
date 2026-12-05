# Architettura

Communia è un repository con due deploy: il client Expo e l’API Hono. Non c’è un server dentro l’app Expo. Il client, a regime, parla solo con l’API (`EXPO_PUBLIC_API_URL`). Senza quell’URL resta il seme sul dispositivo.

## Layer

- **Dominio** (`packages/domain`): tipi, contratto HTTP, validazione, testi invito, seme. Nessuna rete e nessuno schermo.
- **API** (`apps/api`): Hono, Drizzle, Postgres su Supabase. Token Bearer opaco, inviti una tantum, snapshot bacheca.
- **Client applicazione** (`apps/mobile/src/data`): store, `fetch` + Bearer, token in Secure Store sul nativo e in `localStorage` sul web.
- **Presentazione** (`apps/mobile/app`, `apps/mobile/src/ui`): Expo Router, NativeWind, pezzi Carta e collina.

## Flusso

La porta e l’onboarding usano `GuestTemplate`. Si entra con un invito emesso (bootstrap operatore o membro). Chi è appena dentro e non ha `introSeen` va a `/introduzione` (telaio proprio). Poi `AppTemplate` (hero, quattro sezioni, menu). La verità in rete è l’API; se la rete cade restano i dati già a schermo e il banner di v1.

## Aggiungere una funzione

Spec visiva prima, se cambia ciò che si vede. Poi `packages/domain` se cambia una regola condivisa, `apps/api` per gli endpoint, `apps/mobile` per schermate e client. Pipeline distinte: `apps/mobile/**` → EAS, `apps/api/**` → Fly.

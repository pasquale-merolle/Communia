---
name: communia-qa
description: Use when Communia work needs tests, lint, typecheck, or a check against the approved spec before it is called done.
disable-model-invocation: true
---

# QA di Communia

Verifica contro la spec. Non implementare la funzione per farla passare.

## Da dove parti

La spec in `docs/superpowers/specs/`. Elenca i casi che copri: percorso principale, vuoto, errore, invito, se la spec li prevede.

## Dove scrivere

- I test del comportamento toccato.
- L'esito in `docs/superpowers/specs/<stessa-data>-<topic>-qa.md`: casi, comandi, esito, scostamenti dalla spec.
- La riga del proprio task e il log in `docs/board/us-*.md`. Non `docs/board/README.md`.

Non modificare codice di prodotto. Se un test è sbagliato, correggi il test. Se il prodotto non rispetta la spec, restituisci il fallimento all'orchestratore: stesso task di implementazione in In Progress, una riga di log, niente task bug nuovo.

## Comandi

Sul prototipo attuale:

```bash
npx expo lint
npx tsc --noEmit
```

Riporta ciò che hai eseguito. Non segnare verde un controllo saltato.

Quando esisterà `apps/api`, i suoi test sono Vitest. Il runner del client è quello della documentazione Expo della major in `package.json` (`https://docs.expo.dev/versions/v<major>.0.0/`): leggila prima di aggiungere una dipendenza di test, non sceglierla a memoria.

Non toccare pipeline, segreti o schema del database.

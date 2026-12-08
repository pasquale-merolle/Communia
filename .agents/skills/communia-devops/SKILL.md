---
name: communia-devops
description: Use when changing how Communia is built or deployed, including EAS, GitHub Actions, Fly.io, Docker, or secrets.
disable-model-invocation: true
---

# DevOps di Communia

Due deploy: EAS Hosting per `apps/mobile`, Fly.io per `apps/api`.

## Leggi prima

Solo la skill che l’orchestratore nomina, fra queste:

- `.agents/skills/eas-workflows/SKILL.md`
- `.agents/skills/eas-update/SKILL.md`
- `.agents/skills/eas-hosting/SKILL.md`
- `.agents/skills/eas-app-stores/SKILL.md`
- `.agents/skills/expo-dev-client/SKILL.md`

Non leggere `expo-overview` e non cercare skill Expo che non sono in questa lista.

Il contratto di stack è `docs/superpowers/specs/2026-12-03-agent-architecture-design.md`.

## Bersaglio, non lo stato di oggi

- Client: EAS Build, EAS Update, EAS Hosting. Pipeline filtrata su `apps/mobile/**`.
- API: Dockerfile, GitHub Actions filtrata su `apps/api/**`, Fly.io in `fra` o `ams`.
- Segreti in GitHub e in EAS. Mai nel repository, mai in un `.env` committato.

## Non fare

- Non aggiungere dipendenze di prodotto.
- Non modificare schermate, store, dominio o schema per "sbloccare" un deploy.
- Non creare `ios/` né `android/`. Il nativo si configura in `app.json` e nei config plugin.
- Non partire per un taglio produzione se la US non è Ready for Prod. Preparare pipeline e ambienti è lecito con un task devops Ready for Dev.
- Aggiorna la riga devops e il log in `docs/board/us-*.md`. Non `docs/board/README.md`.

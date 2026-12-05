# SDD ledger — plan: docs/superpowers/plans/2026-12-03-nativewind-mobile-shell.md

Pre-flight: Task 1 produce NativeWind/className; Task 2 lo consuma sulle primitive; Task 3 consuma PhoneFrame/Brand; Task 4 consuma classes/Shell; Task 5 docs. Nessun conflitto di nomi.

Ruling: eseguire in questo checkout (branch cursor/prototipo-locale-22cc), non in un worktree nuovo — l’utente ha detto di procedere qui.

Ruling: script SDD attesi sotto .cursor/skills/subagent-driven-development assenti (sono in library/); ledger manuale.

Ruling: animazioni + hover/focus — NativeWind hover:/focus:/active: sulle primitive, transizione CSS su web, @media (prefers-reduced-motion: reduce) le spegne. Non librerie extra.

Ruling: `npx expo lint` richiede una config ESLint assente e fallisce in rete — non aggiunta (fuori spec). Gate: `npx tsc --noEmit` + `CI=1 npx expo export --platform web`.

Task 1–5: complete (uncommitted, tests: npx tsc --noEmit → 0; expo export web → Web Bundled 885 modules)

Final review: code-reviewer 155b4fd3 — verdict approve. Medium theme.ts unused colors: trimmed to bark/forest/goldenrod/white.

Final: minor (deferred): nessun altro. Visual browser: Metro EMFILE dopo kill del processo sulla 8081; export web ok.

# Agent notes — Vibe Playground

## Product (locked)

- Desktop typing arcade for MindX; **not** an AI Roast/Gen demo.
- Space combat theme: Vista ship, aliens, asteroids.
- **ERR = ship HP** (`MAX_ERRORS = 10`). No separate HP system.
- Stages (~2:00): Orbit Letters · Nebula Words · Void Sentences · Drill Sector.
- Auth + high scores: **browser LocalStorage** (`lib/auth/localStore.ts`). No server DB/JSON/API auth.
- SFX only (Web Audio). No BGM. No Nintendo IP.

## Do not

- Reintroduce `data/users.json`, cookie sessions, or `/api/auth/*` without an explicit product change.
- Commit `Mario-Teaches-Typing-1992/`, `.env*`, or local player data.
- Revive AI generation playgrounds as the main product.

## Deploy

- Vercel-ready Next.js app; no required env vars.

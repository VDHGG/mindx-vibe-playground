# Vibe Playground

Desktop **browser typing arcade** for MindX — space combat visuals, original assets (no Nintendo IP).

## Play rules

- **4 stages** (~**2:00** each)
- **ERR = ship HP** — each typo costs 1 ERR; at **10 ERR** the ship is destroyed and the run stops
- Login with **username + password** (stored in **this browser’s LocalStorage**)
- **High scores per player / stage** (best score auto-saved after each run, same browser)
- Desktop keyboard · US QWERTY · SFX only (no BGM)

## Stages

1. **Orbit Letters** — home-row letters  
2. **Nebula Words** — English words  
3. **Void Sentences** — sentences  
4. **Drill Sector** — pattern practice  

## Stack

- Next.js App Router + TypeScript + Tailwind  
- Arcade HUD (Press Start 2P + VT323)  
- Canvas starfighter combat (Vista vs aliens / asteroids)  
- Client auth + scores via LocalStorage (PBKDF2 password hash)  
- Certificate PNG via `html-to-image` (loaded on download)

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → Register → Play.

No server env vars required.

## Deploy (Vercel)

1. Push this repo to GitHub  
2. Import project in Vercel (framework: Next.js)  
3. Deploy — **no environment variables needed**  
4. Smoke-test on desktop Chrome/Edge: register → play → score persists after refresh  

## Notes

- Accounts and scores live **per browser**. Clearing site data logs you out and wipes scores. No cross-device sync.  
- Soft-gate on mobile / coarse pointers.  
- Wrong keys: count ERR, red flash, continue — until 10 ERR or timer ends.  
- Reference folder `Mario-Teaches-Typing-1992/` is for mechanics study only and is gitignored.

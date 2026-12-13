# Satya Academy — Trig Blitz

A browser-based trigonometry challenge with progressive difficulty and a shared global leaderboard.

## Game modes and scoring
- **15 seconds:** 3 points per correct answer.
- **30 seconds:** 2 points per correct answer.
- **45 seconds:** 1 point per correct answer.
- Every correct answer adds **5 seconds**.
- An incorrect answer or an expired timer ends the run.
- Four answer choices; keyboard support: **1–4**.

## Difficulty progression
- **Level 1 — Foundations:** sine and cosine at first-quadrant special angles.
- **Level 2 — Intermediate:** sine, cosine, and tangent across more standard angles and quadrants.
- **Level 3 — Advanced:** all six trigonometric functions at standard special angles.
- **Level 4 — Expert:** all six functions with negative angles and coterminal angles.
- Progression thresholds: 5, 12, and 20 correct answers.

## Global leaderboard
Player names, selected modes, weighted points, correct answers, and highest level are stored in the dedicated Cloudflare D1 database `trig-blitz-leaderboard`. The leaderboard can be filtered by game mode.

## Run locally
Requirements: Node.js 18+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173. The global leaderboard API requires the Cloudflare Worker and D1 binding; it is not available from Vite's static dev server unless separately proxied.

## Production build
```bash
npm run build
npm run preview
```

## Deploy as a separate Cloudflare Worker
- Worker name: `satya-academy-trig-blitz`
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Static asset directory: `./dist`
- D1 binding: `DB` → `trig-blitz-leaderboard`
- Static asset binding: `ASSETS`

The D1 database schema is in `migrations/0001_create_trig_blitz_scores.sql`. The initial schema has already been applied to the dedicated database.

Connect this repository to Cloudflare Workers Builds to deploy it independently from the Satya Academy main website.

## Repository
https://github.com/syysatya/satya-academy-trig-blitz

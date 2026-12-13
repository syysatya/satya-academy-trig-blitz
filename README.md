# Satya Academy — Trig Blitz

A browser-based trigonometry challenge. Players evaluate exact trigonometric values at radian angles while the difficulty increases with correct answers.

## Game rules
- Initial time: **45 minutes**
- Correct answer: **+5 seconds**
- Incorrect answer: **Game Over**
- Timer reaches zero: **Game Over**
- Four answer choices, exactly one correct answer
- Keyboard support: press **1**, **2**, **3**, or **4**

## Difficulty progression
- **Level 1 — Foundations:** sine and cosine at first-quadrant special angles.
- **Level 2 — Intermediate:** sine, cosine, and tangent across more standard angles and quadrants.
- **Level 3 — Advanced:** all six trigonometric functions at standard special angles.
- **Level 4 — Expert:** all six functions with negative angles and coterminal angles.
- Progression thresholds: 5, 12, and 20 correct answers.

## Run locally
Requirements: Node.js 18+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173.

## Production build
```bash
npm run build
npm run preview
```

The production-ready static site is generated in `dist/`.

## Deploy as a separate Cloudflare Worker
- Worker name: `satya-academy-trig-blitz`
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Static asset directory: `./dist`

Connect this repository to Cloudflare Workers Builds to deploy it independently from the Satya Academy main website.

## Repository
https://github.com/syysatya/satya-academy-trig-blitz

# Satya Academy — Trig Blitz

A browser-based trigonometry speed challenge. Players evaluate exact trigonometric values at radian angles under a countdown timer.

## Game rules
- Initial time: **30 seconds**
- Correct answer: **+5 seconds**
- Incorrect answer: **immediate Game Over**
- Timer reaches zero: **Game Over**
- Four answer choices, exactly one correct answer
- Keyboard support: press **1**, **2**, **3**, or **4**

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

## Deploy to Cloudflare Pages
- Build command: `npm run build`
- Build output directory: `dist`

## Repository
https://github.com/syysatya/satya-academy-trig-blitz

## Current scope
Standalone browser prototype; student accounts, cloud-saved scores, teacher dashboard, and shared leaderboard are planned for later iterations.


## Deploy as a separate Cloudflare Worker

This repository is configured for Cloudflare Workers Static Assets.

- Worker name: `satya-academy-trig-blitz`
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Static asset directory: `./dist`

Connect this repository to Cloudflare Workers Builds to deploy it independently from the Satya Academy main website. The default `workers.dev` address is separate; add a custom hostname later if desired.

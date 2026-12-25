# Landing page

The website for Scam Call Practice, our Sarvam Year-End Hackathon 2026 project. It explains the app in English and 10 Indian languages. The app itself is in the root of this repository.

- `/` is the landing page. The phone on it plays a fixed sample call. It does not call Sarvam and needs no API key.
- `/demo.html` is a scripted demo of all five call types in English, Hindi and Marathi.

## Run it

You need Node.js 20.9 or newer.

```bash
cd landing-page
npm install
npm run dev
```

Open http://localhost:3000.

## Host it on Vercel

Import the repository and set **Root Directory** to `landing-page`. Vercel detects Next.js, so leave the other settings as they are.

## Files

| File | What it is |
|---|---|
| `public/home.html` | Landing page, shown at `/` |
| `public/demo.html` | Scripted demo |
| `public/fonts/` | Fonts for all 11 languages |
| `next.config.ts` | Shows the landing page at `/` |
| `scripts/set-site-address.mjs` | Fills in the site address for link previews during a build |

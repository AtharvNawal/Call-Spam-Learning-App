# Landing page

The website for Scam Call Practice, our Sarvam Year-End Hackathon 2026 project. It explains the app in English and 10 Indian languages. The app itself is in the root of this repository.

- `/` is the landing page. The phone on it plays a fixed sample call. It does not call Sarvam and needs no API key.
- `/demo.html` is a scripted sample of five of the ten call types in English, Hindi and Marathi. It needs no microphone. It says on every screen that it is a sample, and links to the app when the page is built with it. The caller's lines are recordings made with Bulbul v4 Pro, in `public/voice`, so they sound the same on every device. After changing a line, run `node scripts/record-demo.mjs` from the root of the repository.
- `/poster.html` is a poster to print, in English, Hindi and Marathi. Its QR code opens the app.

## Run it

You need Node.js 20.9 or newer.

```bash
cd landing-page
npm install
npm run dev
```

Open http://localhost:3000.

## Host it on Vercel

The build in the root of the repository already includes this page and opens it at `/`, so it needs no project of its own. To host it alone instead, import the repository and set **Root Directory** to `landing-page`. Vercel detects Next.js, so leave the other settings as they are.

Add the environment variable `APP_URL` with the practice app's address, for example `https://my-app.vercel.app`, then redeploy. The buttons and the six call cards then open the app. Without it they open the demo. Only the address is kept, so an access code never reaches the page.

A build writes both addresses into `public/home.html`. If you build on your own computer with them set, undo that change before you commit.

## Files

| File | What it is |
|---|---|
| `public/home.html` | Landing page, shown at `/` |
| `public/demo.html` | Scripted demo |
| `public/fonts/` | Fonts for all 11 languages |
| `next.config.ts` | Shows the landing page at `/` |
| `scripts/set-site-address.mjs` | Fills in the site address for link previews and the app address during a build |

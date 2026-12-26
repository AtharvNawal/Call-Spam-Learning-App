# Setup

You need Node.js 22.18 or newer and a Sarvam API key.

```bash
git clone https://github.com/AtharvNawal/Call-Spam-Learning-App.git
cd Call-Spam-Learning-App
npm install
cp .env.example .env.local   # then fill it in
node --env-file=.env.local scripts/check-prism.mjs
npm test
npm run dev
```

Only `SARVAM_API_KEY` and `DEMO_ACCESS_CODE` are needed. The coach also needs an agent on your own Sarvam account: create one with the text in [agents/coach.md](../agents/coach.md) and set `SARVAM_COACH_AGENT_ID`. To use Voice Agents for the calls, also follow [docs/voice-agents-setup.md](voice-agents-setup.md). Then open `http://localhost:3000/app?code=YOUR_DEMO_ACCESS_CODE`.

The landing page is in [landing-page/](../landing-page/README.md). [A script](../scripts/add-landing-page.mjs) copies it in before each build, and it opens at `/`. It can also run by itself, with its own install, lint and build.

## Who can use it

| Variable | Effect |
|---|---|
| `DEMO_PUBLIC=true` | Anyone can start without a code. A wrong code is still refused. The default is `false`. |
| `DEMO_ACCESS_CODE` | People with this code get a higher request limit. |
| `DEMO_ENABLED=false` | Stops the demo for everyone. |

One address can make 90 requests in 10 minutes without a code, or 300 with it. The count is kept in each server's memory. Vercel can run several servers and restart them, so there the limit is best effort only. It slows casual overuse but is not real protection for the credits.

## Links into the app

| Add to the address | Effect |
|---|---|
| `?lang=en`, `hi`, `ta` and so on | Starts in that language. The codes are in [languages.ts](../lib/languages.ts). |
| `?call=bank`, `pay`, `ref`, `del`, `fam` or `inv` | Rings that call once a profile is chosen. `inv` opens day 1 of the investment story. |
| `?code=...` | Uses the access code |
| `?order=fixed` | Sets the order of genuine and scam calls |

Join them with `&`, for example `/app?lang=hi&call=bank`. Any other value is ignored.

## Host it on Vercel

One project hosts both. Leave Root Directory empty, set the Production Branch to `prod-lpg`, and add the variables in [.env.example](../.env.example). The four Voice Agents IDs are optional: without them the "Live voice agent" switch does not show. [vercel.json](../vercel.json) runs the server in Mumbai (`bom1`).

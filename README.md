# Infinity Web and Apps

The website of Infinity Web and Apps, Bengaluru. The full brief is in [PROMPT.md](PROMPT.md); choices made along the way are in [DECISIONS.md](DECISIONS.md).

**Status:** Phase 1 of 5 (foundation and first impression) is built.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Copy `.env.example` to `.env.local` to set the site address and the client portal link. Neither is required.

| Command | What it does |
|---|---|
| `npm run facts` | Lists every business fact still waiting for confirmation |
| `npm run check` | Type-check, lint, unit tests and production build |
| `npm run test:e2e` | Browser tests against the production build (run `npm run build` first) |
| `npm run render:stills` | Re-renders the loop pictures from the 3D scene (needs `npm run dev` running) |

## Change a fact

Open `content/facts.ts`, fill in `value` and set `confirmed: true`. For example, confirming `whatsapp` turns every "Email us" button into "Message on WhatsApp". Unconfirmed facts never reach visitors; in development their place is outlined in red.

## Review the quality tiers

Add `?tier=high`, `?tier=medium`, `?tier=low` or `?tier=still` to the address. The choice lasts until the tab is closed; `?tier=auto` lets go of it.

## Change the loop

Its shape is in `lib/ribbon/curves.ts`, its place in the frame and the camera's flight in `lib/ribbon/compose.ts`, its metal in `lib/ribbon/material.ts`. After any change, run `npm run render:stills` so the pictures match.

## Measured, Phase 1

Production build, Lighthouse mobile preset (throttled 4G) on a cloud machine without a GPU, so the home page ran on the **Low** tier.

| | Target | Home | Pricing |
|---|---|---|---|
| Performance | 85 / 95 | 99 | 99 |
| Accessibility, Best Practices, SEO | 95 | 100 | 100 |
| Largest Contentful Paint | 2.5 s | 0.8 s | 2.1 s |
| Layout shift | 0.1 | 0 | 0 |
| JavaScript in the first load | 180 KB | 149 KB | 149 KB |

Total weight of the home page before scrolling was about 0.6 MB on the High and Medium tiers (400 KB of it JavaScript, the 3D part arriving after the headline has painted).

**Not measured yet:** frame rate and interaction delay of the live 3D on real phones and graphics cards.

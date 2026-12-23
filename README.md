# Infinity Web and Apps

The website of Infinity Web and Apps, Bengaluru. The full brief is in [PROMPT.md](PROMPT.md); choices made along the way are in [DECISIONS.md](DECISIONS.md).

**Status:** Phases 1 and 2 of 5 are built: the foundation, and the full home page journey.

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
| `npm run render:stills` | Re-renders the still pictures from the 3D scenes (needs `npm run dev` running) |
| `npm run render:film` | Re-renders the scroll film of Scene 2, about 3 minutes (needs `npm run dev` running) |
| `npm run render:screens` | Re-photographs the sample screens inside the ribbon (needs `npm run dev` running) |
| `npm run video:film -- clip.mp4 name` | Cuts a real video into the same frame folders (needs ffmpeg) |

## Change a fact

Open `content/facts.ts`, fill in `value` and set `confirmed: true`. For example, confirming `whatsapp` turns every "Email us" button into "Message on WhatsApp". Unconfirmed facts never reach visitors; in development their place is outlined in red.

## Review the quality tiers

Add `?tier=high`, `?tier=medium`, `?tier=low` or `?tier=still` to the address. The choice lasts until the tab is closed; `?tier=auto` lets go of it.

## Change the loop

Its shape is in `lib/ribbon/curves.ts`, its place in the frame and the camera's flight in `lib/ribbon/compose.ts`, its metal in `lib/ribbon/material.ts`. After any change, run `npm run render:stills` and `npm run render:film` so the pictures and the film match.

The ribbon's other shapes are in `lib/ribbon/shapes.ts`. The timing of Scene 2 is `BEATS` in `lib/journey.ts`; the 3D, the film and the captions all read it.

## Use a real video in a film

Run `npm run video:film -- clip.mp4 my-film`, then point the `src` of a `<ScrollFilm>` at `/films/my-film/`. Films are played frame by frame on a canvas, never by seeking a video, and each must stay under 5 MB on desktop and 1.8 MB on phones. `tests/film.test.ts` checks the Scene 2 film.

## Measured, Phase 2

Production build on a cloud machine **without a graphics card**.

| | Target | Result |
|---|---|---|
| Lighthouse mobile, home (Low tier) | 85 performance, 95 the rest | 97 to 98, and 100 for the rest |
| Largest Contentful Paint / layout shift | 2.5 s / 0.1 | 0.9 s / 0 |
| JavaScript in the first load | 180 KB | 154 KB |
| Home page before scrolling | | 0.4 MB (Low), 0.7 MB (High) |
| Scene 2 film, AVIF / WebP | 5 MB desktop, 1.8 MB phone | 1.4 / 3.5 MB and 0.6 / 1.5 MB |
| Full scroll, 390×844, processor slowed 4×, Low tier | 45 fps | 59 to 60 fps in every scene |
| Full scroll, 1440×900, Low tier | 60 fps | 60 fps, except 49 in the hero |
| Memory after 15 visits to the home page | flat | flat at 10.6 MB |

**Not measured yet:** the frame rate of the live 3D (High and Medium tiers). It needs a real graphics card. What can be said is that its script takes about 2% of one processor core while scrolling.

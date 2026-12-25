# Infinity Web and Apps

The website of Infinity Web and Apps, Bengaluru. The full brief is in [PROMPT.md](PROMPT.md); choices made along the way are in [DECISIONS.md](DECISIONS.md).

**Status:** all five phases are built. What is missing is information and accounts that only the owner can supply: `npm run facts` lists the facts, and [Go live](#go-live) lists the accounts.

## Run it

```bash
npm install
```

```bash
npm run dev
```

This runs without any settings. Forms then open the visitor's own email app, and booking and the admin are off.

## Run it with the database

Copy `.env.example` to `.env.local`. Fill in `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` here) and `DATABASE_URL`. This starts a local Postgres if Postgres is installed, and prints its address:

```bash
npm run db:local
```

This prints fresh secrets to paste in as `BETTER_AUTH_SECRET` and `CRON_SECRET`:

```bash
npm run secrets
```

```bash
npm run db:migrate
```

This makes the one admin account. Run it again to change the password; that signs every device out and sets two-factor up anew:

```bash
npm run owner:create
```

Then sign in at `/admin`. Once a database address is set, the server answers every page with an error while anything it needs is missing, and its log names what (never the values).

- **Email** goes through Resend: `RESEND_API_KEY` and `EMAIL_FROM`, on a domain verified there. Until then messages wait, and the admin says so.
- **Booking** opens when weekly hours are saved under Calendar in the admin.
- **The timer** `/api/cron` retries messages and sends reminders every five minutes. Vercel only runs it that often on a paid plan and refuses to deploy it on the free one, so it is not switched on yet. **At launch,** add this line to `vercel.json`: `"crons": [{ "path": "/api/cron", "schedule": "*/5 * * * *" }]`
- **The CRM** (optional) receives each new enquiry, signed. `lib/server/crm.ts` says how to check the signature.

| Command | What it does |
|---|---|
| `npm run facts` | Lists every business fact still waiting for confirmation |
| `npm run check` | Type-check, lint, all tests and production build (needs `npm run db:local`) |
| `npm run test:unit`, `npm run test:db` | Only the tests without, or with, a database |
| `npm run test:e2e` | Browser tests against the production build (run `npm run build` and `npm run db:local` first) |
| `npm run db:generate` | Writes a migration after `db/schema.ts` changes |
| `npm run render:stills` | Re-renders the still pictures from the 3D scenes (needs `npm run dev` running) |
| `npm run render:film` | Re-renders the three scroll films, about 20 minutes. Add a name to do one: `npm run render:film -- apps` (needs `npm run dev` running) |
| `npm run render:screens` | Re-photographs the sample screens inside the ribbon (needs `npm run dev` running) |
| `npm run render:share` | Cuts the pictures for the share images, and the icons, from the stills |
| `npm run render:og` | Draws the pictures shown when a link is sent |
| `npm run cf:build`, `cf:preview` | Builds the site for Cloudflare, and runs it here as Cloudflare would |
| `npm run video:film -- clip.mp4 name` | Cuts a real video into the same frame folders (needs ffmpeg) |

## Change a fact

With the database on, contact details, prices, questions, projects and testimonials are edited under Content in the admin, and what is saved there wins. Otherwise open `content/facts.ts`, fill in `value` and set `confirmed: true`. For example, confirming `whatsapp` turns every "Email us" button into "Message on WhatsApp". Unconfirmed facts never reach visitors; in development their place is outlined in red.

Client work is in `content/projects.ts`. A project reaches the public site once its client agreed and `permission` is `true`; until then it shows on previews only.

## Go live on Cloudflare

Without a database every page is made while building, so the free plan is enough. The site then hands enquiries and call requests to the visitor's own email app.

The site was first published on 25 December 2026, by hand, at `infinity-web-and-apps-website.infinitywebandapps.workers.dev`. Both addresses of the domain are attached and work once its nameservers point to Cloudflare. The steps below make Cloudflare publish every push by itself.

1. In Cloudflare, open Workers & Pages, create an application and import this repository.
2. Build command: `npm run cf:build`. Deploy command: `npx wrangler deploy`. The branch is `main`.
3. The address, `https://infinitywebandapps.in`, is part of `cf:build`. **The Cloudflare version is therefore open to search engines from its first deployment;** previews elsewhere still ask not to be listed.
4. Add `infinitywebandapps.in` and `www.infinitywebandapps.in` under Settings, Domains & Routes. The second forwards to the first.
5. Open the site on a phone, send an enquiry, and send the link to yourself on WhatsApp. Give `/sitemap.xml` to Google Search Console.

To try it here: `npm run cf:build`, then `npm run cf:preview`. Changes to facts, words or projects reach visitors with the next deployment.

**The Cloudflare version holds no admin, calendar or stored enquiries:** it is finished files only. Those need a server that computes for each visit, so a paid plan or another host for that part. `npm run facts` lists the facts still missing. The database itself exists: the Neon project `infinity-web-and-apps-website` in Singapore.

## Search and sharing

- **Which page answers which search, and what is left to do outside the website: `SEO.md`.** Guides are in `content/guides.ts`.
- Title, description and address of a page: `pageMetadata` in that page's file. Two pages may not share a title; a test checks.
- The picture shown when a link is sent: words in `content/share.ts`, drawing in `scripts/render-og.tsx`. Run `npm run render:og` after changing the words or the price. See one at `/og/pricing.jpg`.
- Data for search engines: `components/StructuredData.tsx`. Questions on a page are added to it by themselves.
- `/sitemap.xml`, `/robots.txt` and `/llms.txt` are written from the same content as the pages.

## Review the quality tiers

Add `?tier=high`, `?tier=medium`, `?tier=low` or `?tier=still` to the address. The choice lasts until the tab is closed; `?tier=auto` lets go of it.

## Change the loop

Its shape is in `lib/ribbon/curves.ts`, its place in the frame and the camera's flight in `lib/ribbon/compose.ts`, its metal in `lib/ribbon/material.ts`. After any change, run `npm run render:stills` and `npm run render:film` so the pictures and the film match.

The ribbon's other shapes are in `lib/ribbon/shapes.ts`. The timing of Scene 2 is `BEATS` in `lib/journey.ts`; the 3D, the film and the captions all read it.

## Change an inner page

- The films on `/apps` and `/web-apps`: timing in `lib/films.ts`, the scene in `components/scene/FilmScene.tsx`, the sample screens beside it. Then run `npm run render:screens`, `npm run render:film -- apps web-apps` and `npm run render:stills -- inner`.
- The trade pages: everything they say is in `content/industries.ts`.
- The restyle demo: its four homepages are in `components/inner/samples.tsx`.
- The sample dashboard: its numbers are in `lib/sampleClinic.ts`, shared with the film.

## Use a real video in a film

Run `npm run video:film -- clip.mp4 my-film`, then point the `src` of a `<ScrollFilm>` at `/films/my-film/`. Films are played frame by frame on a canvas, never by seeking a video, and each must stay under 5 MB on desktop and 1.8 MB on phones. `tests/film.test.ts` checks all three films.

## Measured, Phase 5

Production build on a cloud machine without a graphics card. All 14 public pages, one run each.

| | Target | Result |
|---|---|---|
| Lighthouse mobile performance | 85 home, 95 others | 98 on the home page, 99 or 100 on the others |
| Accessibility, best practices, search | 95 | 100 on every page |
| Largest Contentful Paint / layout shift | 2.5 s / 0.1 | 0.8 to 2.0 s / 0 |
| Slowest answer to a tap or key, processor slowed 4× | 200 ms | 128 ms (home), 64 ms (`/websites`), 56 ms (`/web-apps`) |
| Before scrolling | 1.2 MB | 0.2 to 0.4 MB |
| JavaScript in the first load | 180 KB | 147 to 156 KB. The three pages with a film fetch 53 to 61 KB more, once readable |
| Share pictures | small enough for WhatsApp | under 60 KB each |

**Films, after they were rebuilt:** pictures drawn per second during a steady scroll on an emulated phone, processor slowed 4×, no graphics card. `/apps` 23 → 57, `/web-apps` 24 → 49, home page 21 → 37. A real phone draws them with its graphics chip.

axe finds no accessibility fault on any page, on a phone or a desktop. It cannot judge everything: nobody has yet used the site with a screen reader.

**Not measured yet:** the frame rate of the live 3D, which needs a real graphics card; a real phone on mobile data; and the link inside WhatsApp, which needs a public address.

## Measured, Phase 4

Production build on a cloud machine without a graphics card.

| | Target | Result |
|---|---|---|
| Lighthouse mobile performance | 95 | 97 on `/apps` and `/web-apps`; 100 on `/websites`, `/pricing`, `/about`, `/contact` and `/for/dental-clinics` |
| Accessibility, best practices, search | 95 | 100 on each of those |
| Largest Contentful Paint / layout shift | 2.5 s / 0.1 | 0.8 to 1.5 s / 0 |
| JavaScript in the first load | 180 KB | 143 to 152 KB. The two film pages fetch another 53 to 61 KB for scrolling, once readable |
| Before scrolling | 1.2 MB | 0.2 to 0.4 MB |
| Film of `/apps`, AVIF / WebP | 5 MB desktop, 1.8 MB phone | 1.2 / 2.2 MB and 0.5 / 1.0 MB |
| Film of `/web-apps`, AVIF / WebP | 5 MB desktop, 1.8 MB phone | 2.4 / 4.0 MB and 0.9 / 1.5 MB |
| Scrolling both films, phone size with the processor slowed 4×, and desktop | 45 and 60 fps | 60 fps |

## Measured, Phase 3

Production build with a local database, on the same machine. Every page is now rendered per request, which the strict script policy needs.

| | Target | Result |
|---|---|---|
| Lighthouse mobile, home and /book | 85 performance, 95 the rest | 96 and 99, and 100 for the rest |
| Largest Contentful Paint, home / booking | 2.5 s | 0.9 s / 1.4 s |
| JavaScript in the first load, home | 180 KB | 158 KB |
| Time until the server answers | | 6 to 26 ms, with the database next door |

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

# Build prompt: the Infinity Web and Apps website

> **How to use this file.** Create a new, empty GitHub repository. Save this file in it as `PROMPT.md`. Open the repository in Claude Code and send: *"Read PROMPT.md completely. Then build Phase 1 and stop."* After reviewing, send *"Build Phase 2"*, and so on. Fill in Section 2 before Phase 5.

---

# 1. Your role and the job

You are a senior creative developer, art director and full-stack engineer working as one person. Build the complete production website for **Infinity Web and Apps**, a founder-led web and app studio in Bengaluru, India: public site, enquiry and call-booking system, database, email and admin panel.

This is a **standalone project**. Orbit, the founder's SaaS product, has its own website, repository, database and visual identity. Do not share code, styling or data between them. The only connection allowed is one line in the footer linking to Orbit.

**What the site must achieve, in order**

1. A Bengaluru business owner who arrived from a cold email, a phone call or Instagram thinks: "these people are far better than their price", and books a call or sends a WhatsApp message.
2. The site itself is the portfolio. The quality of this website is the proof.
3. The founder, who runs everything himself, can manage every enquiry from one simple screen on his phone.

**The visitor.** Owner of a dental clinic, physiotherapy centre, gym, salon or shop. Often has no website. Busy, on a phone, wary of agencies, not technical. Wants to know: what will I get, what does it cost, how long, can I trust you, how do I reach you. Every page answers those in plain words, however spectacular the visuals are.

# 2. Business facts

Use the confirmed facts exactly. Put the others in `content/facts.ts` as `confirmed: false`.

## 2.1 Confirmed

| Fact | Value |
|---|---|
| Company name | Infinity Web and Apps (also styled "Infinity Web & Apps") |
| Founder and CEO | Harshavardhan Gowda, who is also the developer |
| Based in and serving | Bengaluru, India |
| What it does | Websites, mobile apps, web apps and dashboards |
| Entry offer | A standard business website for **₹10,000** |
| Email | infinitywebnapps@gmail.com |
| Instagram | @infinity.webandapps |
| Reply time | Within one working day |
| Current site | infinity-web-and-apps.vercel.app |
| Existing client portal | A separate app; link to it through `NEXT_PUBLIC_CLIENT_PORTAL_URL` |

## 2.2 I still need to fill these in

| Needed | My answer |
|---|---|
| WhatsApp and phone number | `[[ ]]` |
| Domain name | `[[ ]]` |
| Exactly what ₹10,000 includes (pages, revisions, delivery days, domain, hosting) | `[[ ]]` |
| Is GST added to ₹10,000? GSTIN, if registered | `[[ ]]` |
| Payment terms, for example 50% to start | `[[ ]]` |
| Yearly cost after the first year (domain, hosting, support) | `[[ ]]` |
| Starting prices for e-commerce, apps and dashboards, or keep "fixed quote" | `[[ ]]` |
| Do I take clients outside Bengaluru? (The hero and one FAQ say yes) | `[[ ]]` |
| Real projects I may show, with each client's permission | `[[ ]]` |
| Real testimonials, with name, business and permission | `[[ ]]` |
| Call hours, for example Mon–Sat, 10:00–19:00 | `[[ ]]` |
| Registered business name and address for the legal pages | `[[ ]]` |
| A good photo of me, and my story in a few lines | `[[ ]]` |

## 2.3 Do not carry over from the current site

The current site shows Kora Coffee, Halo Fitness, Northwind Fleet and Lumen Clinic as finished work, a quote from "Priya Raman", figures such as "+62% online orders" and "4.8★ on 12k reviews", statistics that read zero, and "2 build slots open". **Use none of it** unless I confirm in writing that a specific item is real.

Do not mention team size, office size or revenue goals. "Founder-led" is accurate and is a strength: the client talks to the person who builds the site.

# 3. Creative direction: one unbroken line

## 3.1 The idea

Everything on the site is made from **one continuous ribbon**. It begins as an infinity loop. As the visitor scrolls, the same ribbon, never cut, bends into a browser window, then a phone, then a chart, then a path through the process, and finally closes back into the loop around the contact form.

The message without words: one person takes your idea from start to finish, and nothing is lost in between.

This is the one thing people should remember. Everything else on the page stays quiet so that the ribbon can be spectacular.

## 3.2 Colour

| Token | Hex | Where |
|---|---|---|
| `ink` | `#06070F` | Night sections. Kept from the current site |
| `graphite` | `#141724` | Raised surfaces on ink |
| `bone` | `#F2EEE5` | Day sections, and text on ink |
| `marigold` | `#FFB100` | The ribbon's lit edge, main buttons, focus rings on ink |
| `clay` | `#C8472B` | Rare second accent: errors, one highlight per page |
| `mist` | `#8D92A6` | Secondary text on ink |
| `ink-soft` | `#4A4D5C` | Secondary text on bone |

Marigold comes from the flower garlands at KR Market. It roots the brand in Bengaluru and keeps the site away from the usual purple-and-blue technology gradient. Buttons are marigold with ink text. On bone, use ink for focus rings and links, because marigold is too light to see there.

The page moves from **night (ink) to day (bone) and back to night**. Services and process sit in daylight because that is where people need to read. No gradient text, no neon glow, no glass cards.

## 3.3 Type

- **Unbounded** (kept from the current site) for the hero and scene titles only. Weights 500–700, tight leading (0.98), at most 8 words on screen at a time.
- **Hanken Grotesk** for everything else: 17–18 px body, line height 1.6, line length 66 characters at most.
- Numerals in prices use tabular figures.
- Scale: 14, 16, 18, 22, 30, 44, 68, 104 px on desktop. The hero is `clamp(2.6rem, 8vw, 6.5rem)`.
- Sentence case everywhere. No small uppercase label above headings, and no numbered section markers except in the process, which really is a sequence.

## 3.4 Materials and textures

The ribbon is **brushed dark titanium with a polished marigold edge**: about 6 mm thick in feel, soft anisotropic highlights running along its length, fine scratches at 3% strength, slight thin-film colour where it bends sharply.

- Night backdrop: ink with a very slow, large, low-contrast light falling across it, plus 2.5% film grain so gradients do not band.
- Day backdrop: warm, uncoated paper. A subtle fibre normal map, lit from the upper left, with the ribbon casting a real soft shadow on it.
- Flat elements stay flat. Texture belongs to the ribbon and the two backdrops only.

## 3.5 Layout

- 12 columns on desktop, 4 on phones. Maximum content width 1280 px. Side padding 20 px on phones.
- Text is left-aligned. Vary the composition between sections; do not stack identical centred blocks.
- Use cards only for things that are truly separate objects (projects, price options). Services, process and FAQs are set as type and rules, not boxes.
- Corner radius: 4 px on interface elements, none on images.

# 4. The signature 3D: building the ribbon

**Geometry.** One custom ribbon mesh, built in code:

- Define each shape as a closed Catmull-Rom curve sampled at the same 400 points, so any shape can blend into any other by interpolating matching points.
- Loop: the lemniscate `x = a·cos t / (1 + sin² t)`, `y = a·sin t·cos t / (1 + sin² t)`, with `z = 0.35·sin t` so that the crossing passes over itself instead of intersecting.
- Sweep a flat rounded-rectangle cross-section along the curve. Use parallel-transport frames, not Frenet frames, or the ribbon will flip at inflection points.
- Do the morph in the vertex shader: upload the shapes as a data texture and blend with a `uMorph` uniform. Do not rebuild geometry on the CPU each frame.
- Per-shape twist and width, so a "screen" edge is thin and crisp while the loop is broad.

**Shapes to author:** `loop`, `browser` (rounded rectangle with a small tab notch), `phone`, `chart` (a rising line that returns along the baseline), `path` (a long S across the page), `cup` (loop opening around the form).

**Material.** `MeshPhysicalMaterial` extended with `onBeforeCompile`: anisotropy along the ribbon direction, `metalness` 0.9, `roughness` 0.38 on the faces and 0.08 on the marigold edge, light iridescence. A `uFlow` uniform sends a soft highlight travelling along the length.

**Pointer.** On desktop the loop leans up to 6° toward the cursor on `--spring-soft`, and the light follows. On phones it leans with scroll velocity instead. Never request motion-sensor permission.

# 5. Site map

| Route | Purpose |
|---|---|
| `/` | The ribbon journey, from first impression to enquiry |
| `/websites` | Business websites. The ₹10,000 offer in full |
| `/apps` | Mobile apps |
| `/web-apps` | Web apps, dashboards, internal tools |
| `/pricing` | What it costs, and what changes the price |
| `/work`, `/work/[slug]` | Real projects only. Hidden from navigation until one is confirmed |
| `/for/dental-clinics`, `/for/physiotherapy`, `/for/gyms`, `/for/salons` | Landing pages for outreach |
| `/about` | Harshavardhan, how he works |
| `/book` | Book a call |
| `/contact` | Form, WhatsApp, email |
| `/privacy`, `/terms` | Legal |
| `/admin/*` | Private |

**Navigation.** Logo; Websites, Apps, Pricing, About; button "Book a call". On phones: a bottom bar with two thumb-reach actions, "WhatsApp" and "Book a call", that appears after the hero and hides while a form is focused.

# 6. Home page, scene by scene

Use this copy as written unless a fact in Section 2 changes it.

## Scene 1: The loop (live 3D, night)

**On load (1.8 s, once per session):** the headline is already there. A point of marigold light draws the ribbon along its own path until it closes into the infinity loop, then the metal catches the light. No loading screen and no percentage counter.

> # Your business deserves a website people remember.
> We design and build websites, apps and dashboards for businesses in Bengaluru and beyond. Business websites start at ₹10,000.
>
> **[Book a call]**  [Message on WhatsApp]

Layout: text in the lower left; the loop large, crossing the right edge, partly cropped. On phones the loop sits in the top half and the text below.

**On scroll:** the camera moves toward the crossing point of the loop and passes through it. As it does, ink gives way to bone: night becomes day.

## Scene 2: What we make (pinned, 300vh; FILM on the Medium and Low tiers)

The ribbon, now in daylight on paper, takes three shapes. The text changes beside it. Real interface is shown inside each shape, rendered as HTML texture or stills.

**Browser**
> ## Websites
> A fast, good-looking site that shows up on Google, explains what you do and makes it easy to call you.
> [See websites]

**Phone**
> ## Mobile apps
> One app for iPhone and Android: bookings, orders, memberships, whatever your customers keep asking for.
> [See apps]

**Chart**
> ## Web apps and dashboards
> Replace the register, the spreadsheet and the WhatsApp groups with one screen that shows how the business is doing.
> [See web apps]

Inside the shapes show **clearly fictional** sample screens (an invented clinic, an invented gym) with a small caption: "Sample design".

## Scene 3: Before and after (interactive, day)

The visitor drags the ribbon's marigold edge across a phone-sized screen. Left: a clinic that exists only as a map pin and a phone number. Right: the same clinic with a proper website.

> ## Your customers already look you up. What do they find?
> Drag to compare.

Works by touch, mouse and arrow keys. On first view it moves slightly by itself once to show that it can be dragged.

## Scene 4: The ₹10,000 website (day, quiet, no 3D)

The most important commercial section. Large type, high clarity.

> ## A complete business website for ₹10,000
> One price, agreed before we start.

List what is included from Section 2.2. **Proposed list, marked unconfirmed until I approve it:** design made for your business; works on every phone; call, WhatsApp and directions buttons; enquiry form that reaches your phone; basic Google setup; your photos and text placed for you.

Beside it, in the same size type, what costs extra: online payments, large product catalogues, custom features. Being open about this builds more trust than any effect on the page.

> [Book a call]  [See full pricing]

## Scene 5: How it works (day; the ribbon becomes a path)

The ribbon runs down the page as a long S. A marigold light travels along it with the scroll and each step settles as the light arrives.

1. **We talk.** A short call about your business and what you want the site to do.
2. **You see a design.** Before any code is written, you see how it will look on your own phone.
3. **We build it.** You get a private link and can watch it take shape.
4. **It goes live.** We connect your domain, check everything and hand it over.

Show no week counts until I confirm delivery times.

## Scene 6: Who you'll work with (day to night)

> ## You talk to the person who builds it
> I'm Harshavardhan Gowda, founder of Infinity Web and Apps. I design it, I write the code and I pick up the phone. No account managers, no message passed along three people.

Photo of the founder if supplied. If not, typography only: no stock photo, no illustration of a person.

## Scene 7: Work (renders only when confirmed projects exist)

One project at a time, full width. The live site plays as a FILM inside the ribbon browser frame. Client name, what was built, link. Show results only if the client supplied the numbers.

## Scene 8: Questions (night, no 3D)

An accessible accordion:

- **How much does a website cost?** A standard business website is ₹10,000. If you need online payments, a large catalogue or something custom, you get a fixed quote before we start.
- **I don't have photos or text ready. Is that a problem?** No. Tell us about the business on the call and we'll help you put the words together. Good phone photos are enough to begin.
- **Will it work on phones?** Yes. We design for the phone first, because that is where most of your customers will see it.
- **Will I come up on Google?** We set the site up properly so Google can read it. Nobody can honestly promise you the first position.
- **Can I change things later?** Yes. We'll agree on the call whether you want to edit it yourself or send changes to us.
- **Do you work outside Bengaluru?** Yes, everything can be done over calls and WhatsApp.

## Scene 9: Close the loop (live 3D, night)

The ribbon returns, opens, and settles around the form. When the form is sent, the ribbon closes into the infinity loop and the light runs once round it. This is the reward moment; make it beautiful.

> ## Tell us about your business
> We reply within one working day.

Fields: name; phone or WhatsApp; business name; what you need (Website, App, Web app or dashboard, Not sure yet); anything else (optional). Button: **Send enquiry**. Success: "Thanks, {name}. We have your message and will reply within one working day." with a WhatsApp button for people in a hurry.

**Footer:** email, WhatsApp, Instagram, page links, client portal, "Also from us: Orbit", reduce-motion switch, legal links, and the logo set very large with the ribbon's edge light passing behind it.

# 7. Inner pages

**`/websites`** Opens on the browser ribbon, smaller and calm. Then: what you get; the ₹10,000 offer; a live demo where typing a business name and choosing a type (clinic, gym, salon, shop) restyles a sample homepage instantly in the browser. This is the page's one showpiece. It uses prepared templates with no AI call, and ends in "Like this? Send it to us", which attaches the choices to the enquiry.

**`/apps`** The phone ribbon turns with scroll through three sample flows: booking, membership, ordering. Explain in plain words what app stores require, what affects the cost, and when a website is the better choice. Saying "you may not need an app" wins trust.

**`/web-apps`** A register page, a spreadsheet and chat bubbles fold into one dashboard as a FILM. The dashboard then becomes real HTML that visitors can click: filter, switch day or month. Label it "Sample data".

**`/pricing`** The ₹10,000 website first; then e-commerce, apps and web apps with "fixed quote after one call" or my starting prices; what changes the price; running costs after launch; payment terms; FAQs. A short estimator may show a range only if I supply the numbers. No fake crossed-out prices.

**`/for/[industry]`** One template, genuinely different content per industry: the actual problem, the sample screen, the features and the questions.

- *Dental clinics:* new patients comparing clinics by phone; treatments and approximate fees; appointment requests; directions and parking.
- *Physiotherapy:* conditions treated, explained simply; home visits; what happens in a first session; a contact route for people in pain who want help today.
- *Gyms:* memberships, trial visit, trainers, class times, photos of the real floor.
- *Salons:* price list, booking on WhatsApp, work gallery, opening hours.

For health businesses make no treatment claims and invent no patient stories. These pages accept `?ref=` so outreach emails can be tracked.

**`/about`** The founder's story (from Section 2.2), how he works, what he won't do: vanish after payment, hide costs, promise first place on Google.

**`/book`** See 8.2. **`/contact`** Form, WhatsApp, email, hours. **404:** the ribbon tied in a knot. "This page got tangled." Links home.

# 8. Backend

## 8.1 Stack

Next.js (App Router, TypeScript strict, Server Components by default), Tailwind CSS 4, React Three Fiber, drei, GSAP, Lenis, Motion, Postgres on Neon, Drizzle ORM, Better Auth (admin only), Resend for email, Zod, Vitest, Playwright. Host on Vercel, Mumbai region for functions, database in the nearest available region. Use a Vercel plan that permits commercial use.

## 8.2 What it does

**Enquiries.** Server action → validate → save → email me → confirmation email to the visitor if they gave an address → return success. Save first: if email fails, the enquiry is still stored, marked `notify_failed` and retried. Also offer "Send on WhatsApp instead", which opens `wa.me` with the message already written.

**Call booking.** Visitor picks a day and a 20-minute slot; times shown in IST, with the visitor's own time beside it if different. Availability comes from weekly hours, blocked dates, 4 hours' minimum notice and a 21-day window. A unique database constraint on active slot start makes double booking impossible. Send a confirmation with an `.ics` file and a private link to move or cancel. Send a reminder 2 hours before, using a scheduled job that is safe to run twice.

**Source tracking.** Store `ref`, UTM values, landing page and referrer with each enquiry, so I can see whether cold email, calls or Instagram brings clients.

**CRM hand-off.** If `CRM_WEBHOOK_URL` is set, post each new enquiry there, signed with HMAC and retried three times. The site must work fully without it.

## 8.3 Data model

| Table | Main columns |
|---|---|
| `enquiries` | id, name, phone, email, business_name, need, message, design_choices (jsonb), source, ref, utm (jsonb), landing_path, status, notes, follow_up_at, consent_version, consent_at, notify_status, created_at |
| `enquiry_events` | id, enquiry_id, type (created, status_changed, note, call, email), data (jsonb), created_at |
| `bookings` | id, enquiry_id, starts_at, ends_at, status, manage_token_hash, reminder_sent_at, created_at |
| `availability` | weekday, start_time, end_time |
| `blocked_dates` | date, reason |
| `projects` | id, slug, client_name, title, summary, body, services, year, live_url, cover, film_path, permission_note, published, sort_order |
| `testimonials` | id, quote, person, business, permission_note, published |
| `faqs` | id, page, question, answer, sort_order, published |
| `settings` | key, value (jsonb): phone, WhatsApp, hours, prices, inclusions |

Enquiry status: `new → contacted → call booked → quoted → won / lost`. A project or testimonial cannot be published while `permission_note` is empty; enforce this in the database as well as the form.

## 8.4 Admin, designed for a phone first

- **Today:** new enquiries, calls today, follow-ups due. One tap to call, WhatsApp or email.
- **Enquiries:** search, filter by status and source, change status, notes, next follow-up date, CSV export.
- **Calendar:** bookings, weekly hours, blocked dates.
- **Content:** projects, testimonials, FAQs, prices, contact details. Saving refreshes the public page within seconds.
- **Numbers:** enquiries and won clients by source, by week. Show counts beside percentages.

Plain, fast interface with the same type and colours. No 3D in admin.

## 8.5 JSON-LD

`ProfessionalService` with name, area served, email, Instagram and the ₹10,000 `Offer`; `FAQPage` where FAQs appear; `BreadcrumbList` on inner pages; `Person` on About.

# 9. Engineering standards

## 9.1 Scroll-film system (the "video scrolls as you scroll" effect)

Build one reusable component, `<ScrollFilm>`, and use it wherever a scene is marked **FILM**.

**How it works.** Do not scrub an MP4 with `video.currentTime`. It stutters on iPhones and on most mid-range Androids, because the decoder has to seek to keyframes. Draw a numbered image sequence to a `<canvas>` instead:

1. The section is a tall wrapper (its height sets the scrub length) holding a `position: sticky; top: 0; height: 100svh` stage.
2. GSAP ScrollTrigger maps wrapper progress 0–1 to a frame index, with `scrub: 0.6` so motion has a little weight.
3. Decode frames with `createImageBitmap`. Load the first frame, then every 8th, then every 4th, then the rest. If the exact frame is missing, draw the nearest loaded one. The canvas is never blank.
4. Draw with "cover" maths, honouring a per-film focal point so the subject is never cropped on a phone.
5. Redraw only when the frame index changes. Cap canvas DPR at 2 on desktop and 1.5 on phones.
6. Start fetching when the section is within 1.5 viewports. Close bitmaps when it is more than 3 viewports away, so memory stays bounded.

**Props:** `src(frameIndex, variant)`, `frameCount`, `focal`, `length` (in viewport heights), `poster`, `alt`, and `children(progress)` for captions pinned over the film.

**Two variants of every film**

| | Desktop | Phone |
|---|---|---|
| Size | 1600×900 | 720×1280, composed for portrait rather than cropped |
| Frames | 120 | 72 |
| Format | AVIF, with WebP fallback | AVIF, with WebP fallback |
| Total weight | 5 MB maximum | 1.8 MB maximum |

**Where the frames come from.** You cannot film anything, so render the frames yourself from the project's own 3D scenes:

- Create `/render/[film]`, a route available only in development, which shows the scene at a fixed size and exposes `window.__setProgress(p)`.
- Write `scripts/render-film.ts`. It uses Playwright to step `p` from 0 to 1, waits for the frame to be drawn, captures it, and encodes with `sharp`.
- Pre-rendering means you can use settings too heavy for live phones: high-sample transmission, soft shadows, depth of field and motion blur by averaging 4 sub-frames.
- Keep the filenames stable. If I later supply real footage, `scripts/video-to-film.ts` (ffmpeg) must turn an MP4 into the same folder structure with no code changes.

**Seams.** Where a live 3D scene hands over to a film, match the camera, lighting and background colour at the join, and cross-fade over 6% of the scroll. If the join is visible, fix it before moving on.

## 9.2 Smooth scroll and choreography

- Use Lenis for smooth wheel scrolling on desktop only. Leave touch scrolling native. Drive Lenis from the GSAP ticker so there is one clock.
- GSAP + ScrollTrigger own every scroll-linked animation. Motion (the React library) owns component enter, exit and layout animation. Never let both animate the same property on the same element.
- Create all GSAP work inside `useGSAP` with a scope so it cleans up on route change. Use `ScrollTrigger.matchMedia` for separate phone and desktop timelines.
- Call `ScrollTrigger.refresh()` after fonts load and after any image without known dimensions.
- Animate `transform` and `opacity` only. Clip-path is allowed for short reveals. Never animate `filter: blur()` on large areas.
- Do not hijack scrolling. The page always moves when the visitor scrolls, the Back button works, and anchor links land in the right place.
- Pin no more than three scenes on the home page, none longer than 350vh on a phone.

**Motion tokens**

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Entrances |
| `--ease-inout` | `cubic-bezier(0.65, 0, 0.35, 1)` | Scene changes |
| `--spring-ui` | stiffness 380, damping 32 | Buttons, toggles, menus |
| `--spring-soft` | stiffness 120, damping 20 | Cards, 3D follow |
| `--t-fast` / `--t-base` / `--t-slow` | 160 / 320 / 720 ms | Hover / UI / reveals |

Text reveals happen once per page view. Most headings do not animate at all: motion belongs to the signature scenes and to controls the visitor touches. If everything moves, nothing stands out.

## 9.3 3D rules

- React Three Fiber with drei. One persistent `<Canvas>` per page, fixed behind the content, whose scene changes with scroll. Do not mount several canvases.
- Load all 3D through `next/dynamic` with `ssr: false`, after the headline has painted. The headline, sub-line and main button are real HTML and never wait for WebGL.
- Build geometry in code (`TubeGeometry`, `ExtrudeGeometry`, `RoundedBox`, `InstancedMesh`). Any GLB you do add is Draco- or Meshopt-compressed with KTX2 textures, 400 KB maximum each.
- Bake lighting or use one small HDRI (256 px, generated in code with drei's `<Lightformer>`). Real-time shadows: one light, 1024 map, only on the high tier.
- `frameloop="demand"` whenever the scene is still. Stop rendering when the tab is hidden or the canvas is off screen.
- Dispose geometries, materials and textures on unmount. Moving between pages 20 times must not grow GPU memory.

**Quality ladder.** Choose a tier on load, then watch the real frame rate and step down (never up) if it stays below 45 fps for 2 seconds.

| Tier | Who gets it | What they see |
|---|---|---|
| High | Desktop with a proper GPU | Transmission glass, bloom, depth of field, DPR up to 2 |
| Medium | Most laptops, newer phones | Same scenes, environment-mapped glass instead of transmission, no depth of field, DPR 1.5 |
| Low | Older phones, 4 GB RAM or less | Pre-rendered films and stills only, no live WebGL |
| Still | `prefers-reduced-motion`, `Save-Data`, WebGL unavailable | A composed still per scene, with every word of content present |

The Still tier is a designed version of the site. Review it as carefully as the High tier.

## 9.4 Performance budget

Most visitors here are in India, on a mid-range Android phone on mobile data. Test for them first.

| Measure | Target (mobile, throttled 4G) |
|---|---|
| Largest Contentful Paint | under 2.5 s |
| Interaction to Next Paint | under 200 ms |
| Cumulative Layout Shift | under 0.1 |
| JavaScript before interaction | under 180 KB compressed |
| Weight before first scroll | under 1.2 MB |
| Lighthouse mobile: Performance | 85 or higher on home, 95 or higher on inner pages |
| Lighthouse: Accessibility, Best Practices, SEO | 95 or higher everywhere |

Self-host fonts with `next/font`, preload at most two files, and subset them. Give every image explicit dimensions. If a visual effect breaks the budget, simplify the effect, not the budget.

## 9.5 Accessibility

- WCAG 2.2 AA. Body text contrast at least 4.5:1, measured over the busiest frame behind it, not the average.
- Everything works by keyboard, with a clearly visible focus ring in the accent colour. Include a skip link.
- Canvases are `aria-hidden`. The meaning of each scene lives in real text beside it.
- With `prefers-reduced-motion`: no pinning, no parallax, no auto-moving elements, 150 ms fades at most. Also provide a visible "Reduce motion" switch in the footer and remember the choice.
- No sound plays by itself. Anything that moves for more than 5 seconds can be paused.
- Tap targets are at least 44×44 px. Forms have visible labels, inline errors in plain words, and keep what was typed when something fails.

## 9.6 Security and privacy

- Validate every input on the server with Zod. Never trust the client for price, status or role.
- Rate-limit each public form by IP and by contact detail (5 per hour), and add a honeypot plus a minimum fill time. Add Cloudflare Turnstile only if spam gets through.
- Admin sits behind Better Auth: email and password with two-factor, one invited owner account, and no public sign-up. Check the session and role in every server action and route handler, not only in middleware.
- Set a strict Content Security Policy, HSTS, `X-Content-Type-Options`, `Referrer-Policy` and `frame-ancestors 'none'`.
- Keep secrets in environment variables only, validated at start-up. Commit `.env.example` with names and no values.
- India's Digital Personal Data Protection Act, 2023 applies. Ask for clear consent beside each form, un-ticked by default, naming what it is for. Marketing consent is separate from replying to the enquiry. Store the consent text version and time. Let people ask for their data to be deleted.
- Use cookieless analytics so no cookie banner is needed. If that changes, add a banner whose "Decline" is as easy as "Accept".
- Escape all user text in emails and in admin. Log errors without personal details.

## 9.7 SEO and sharing

- Server-render every word of content. View-source must show all the copy, prices and FAQs.
- Unique title and description per page, canonical URLs, `sitemap.xml`, `robots.txt`, and an `llms.txt` summary.
- JSON-LD as listed in the page specs. Never add review or rating markup without real, published reviews behind it.
- Generate an Open Graph image per page with `next/og`, in the site's own style. Check how the link looks in WhatsApp, because that is where it will mostly be shared.
- Statistics must be server-rendered at their final value and then animated in the browser. Never ship HTML that says "0".

## 9.8 Honesty rules (these override design)

1. Never invent a client, case study, testimonial, rating, user count, award, press mention, partner badge or statistic. Not as filler either.
2. Anything I have not confirmed lives in `content/facts.ts` with `confirmed: false`. Components must not render unconfirmed facts. In development show them outlined in red. `npm run facts` prints everything still waiting for me.
3. If a section has no confirmed content, leave the section out. The page must look complete without it.
4. No fake urgency: no invented slot counts, countdowns or "12 people are viewing this".
5. Label demo data as demo data wherever a reader could mistake it for real results.

## 9.9 How to work

Build in the phases below. At the end of each phase: run type-check, lint, tests and a production build; take screenshots at 390×844, 820×1180 and 1440×900; look at them critically; fix what is wrong; then stop and show me the screenshots with a short list of what I need to decide.

- Make sensible decisions yourself and note them in `DECISIONS.md`. Ask only when the answer costs money, cannot be undone, or needs a business fact you do not have.
- Do not leave TODOs, dead buttons, lorem ipsum, or links that go nowhere.
- Do not claim something works unless you ran it. If a target is missed, say by how much.
- Use the current stable version of each library. As of 23 December 2026, npm shows Next.js 16.5, React 19.3, three 0.188, React Three Fiber 9.8, drei 10.7, GSAP 3.15, Lenis 1.3, Motion 15, Tailwind CSS 4.3, Drizzle 0.45, Better Auth 1.7 and Zod 4.6. Read the official docs for any API you are not certain about.

# 10. Build phases

**Phase 1: Foundation and first impression.** Project setup, tokens, fonts, layout, navigation, footer; the ribbon mesh with the `loop` shape and final material; Scene 1 complete on all four quality tiers. *Done when* the hero looks finished on a phone and a desktop, and the headline paints before any WebGL loads.

**Phase 2: The journey.** Remaining ribbon shapes and morphs, `<ScrollFilm>`, the render script, Scenes 2–9 with final copy. *Done when* the home page scrolls end to end with no visible seams at 60 fps on a laptop and at least 45 fps on a mid-range phone profile.

**Phase 3: Backend.** Database, migrations, enquiry flow, booking, emails, admin. *Done when* tests prove that two people cannot book the same slot, a failed email never loses an enquiry, and a signed-out visitor cannot reach any admin data.

**Phase 4: Inner pages.** All routes in Section 5, the restyle demo and the industry pages.

**Phase 5: Finish.** Fill in facts, SEO, Open Graph images, legal pages, performance and accessibility passes, end-to-end tests of enquiry, booking, cancelling and admin, deployment, and `README.md` explaining how to run it, edit content and render films.

**Final checks**

- [ ] `npm run facts` shows nothing unconfirmed on a public page
- [ ] No invented client, quote, rating or number anywhere, including metadata
- [ ] Enquiry sent from a real phone on mobile data reaches my inbox
- [ ] Reduced-motion version reviewed on every page
- [ ] WhatsApp link preview looks right
- [ ] Section 9.4 budget met, with the measured numbers in `README.md`
- [ ] Privacy and terms pages carry my real business details

**The standard.** When you think it is finished, look at the home page once more on a phone and ask: would a clinic owner send this to a friend and say "look at this website"? If not, find the weakest scene and rebuild it.

Start now with Phase 1.

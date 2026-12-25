# Decisions

## Phase 1

**Links to pages from later phases.** The navigation needs Websites, Apps, Pricing, About and Book a call, but those pages belong to Phases 3 and 4, and dead links are not allowed. Each has a short, true page made from the brief's own copy.

**WhatsApp shows as "Email us"** until the number is confirmed.

**"Bengaluru and beyond"** is used as supplied, although clients outside Bengaluru is still unconfirmed. `npm run facts` keeps listing it.

**The camera goes through the left eye of the loop, just beside the crossing,** not the exact crossing point: metal is there, and the camera would have to pass through solid ribbon. A test proves it never touches the metal at any screen shape.

**Daylight opens inside the loop.** Night becomes day as a dawn seen through the ribbon, rather than a cross-fade.

**Low tier** uses a pre-rendered picture that the scroll flies into, with a drawn line for the opening. It stays this way: one 17 to 27 KB picture does the job of a film several hundred times its weight.

**High tier differs by bloom, depth of field and resolution.** "Transmission glass" in the ladder does not apply to a metal ribbon.

**Leaner libraries.** The 3D canvas uses React Three Fiber's `createRoot` instead of `<Canvas>`, so unused parts of three.js are left out. drei and Motion are not installed yet because nothing in Phase 1 needs them; the studio lighting is built in code the way drei's Lightformer does it.

**Rupee sign.** Hanken Grotesk has no ₹. A 1 KB file supplies that one character from Albert Sans. Its other digits are already tabular.

**TypeScript 6.0 and ESLint 9,** not the newest majors, because Next.js's lint rules do not support TypeScript 7 yet.

**Content Security Policy.** Framing, base address, plugins and form targets are locked down now. The strict script policy came in Phase 3.

**Known warning.** React Three Fiber 9.8 logs that `THREE.Clock` is deprecated. It comes from the library, is harmless, and will go with its next update.

## Phase 2

**One canvas for the whole page.** It lies above every section's ground and below its words. It holds still for the pinned scenes and moves with the page for the path and the form, so touch scrolling never slides the ribbon away from the text. Touch screens get 12% of spare canvas above and below for the same reason.

**The ribbon relaxes between shapes.** A straight blend cuts the corners off each frame on the way. It passes through a loose twisting band instead.

**Film frames are transparent.** The page's own paper shows through them, so the film has no background colour to mismatch. The film and the live scene are drawn by the same code and timing, so the join does not show.

**`<ScrollFilm>` captions carry `data-from` and `data-to`** instead of the `children(progress)` in the brief. The words can then be ordinary server-rendered HTML, and nothing re-renders while scrolling. Tabbing to a hidden caption's link scrolls to it.

**The film is fetched only after the first scroll,** then within 1.5 screens as specified. Scene 2 is that close from the start, and someone who only reads the headline should not pay for it. Fast changes average 16 moments per frame rather than 4, which left visible ghosts.

**Low and Still tiers draw the path as a flat ribbon** from the same points as the 3D one.

**Left out until confirmed:** what the ₹10,000 includes, the question about working outside Bengaluru, and the Work section. The founder section is type only until there is a photo.

**The thumb bar hides on a phone held sideways,** where it would take a quarter of the screen.

**Sample businesses** are Little Fern Dental and Ironleaf Gym. Both are invented and labelled "Sample design"; the chart says "Sample data".

## Phase 3

**The site still runs without a database.** Forms then open a ready-written email and say so ("One tap left"); booking and the admin are off. With a database address set, every other required setting is checked at start.

**The database decides who gets a time.** Two rules in Postgres (one start time once, no overlap) make a double booking impossible, however many people press at the same moment. The page's own list of free times is only a convenience.

**Messages are written down with the enquiry, in one step, and sent afterwards.** The visitor never waits for the email service. A failed email is tried nine times over about two days, the CRM four times; then it waits in the admin behind "Try again". Resend gets the same key for every attempt, so a repeat arrives once.

**Moving or cancelling needs only the private link.** The database stores a fingerprint of the link, not the link. Opening it changes nothing: a button does, because email scanners open links.

**The calendar stays closed until hours are saved in the admin.** The brief's hours were never confirmed, and offering invented ones would be worse than asking by email.

**What is saved in the admin counts as confirmed** and wins over `content/facts.ts`. Projects and testimonials cannot be published without a note of who gave permission; the database refuses it as well.

**The home form asks for no email address,** as the brief lists its fields. Someone who writes there gets no email confirmation. The booking form asks for one, optionally.

**Consent is one un-ticked box** about storing and replying. Nothing asks to send marketing, because none is sent. Deleting an enquiry in the admin deletes everything about that person's enquiry, calls and messages included.

**Robots get an honest refusal.** A hidden field, a minimum time of a few seconds, and five sends an hour for each address and number. A person caught by mistake is offered email rather than a false thank-you. Addresses and numbers are kept for this only as keyed fingerprints.

**One admin account, made from the command line.** No sign-up, no password reset by email, two-factor always. Every admin function checks for the owner itself; the tests call each one signed out, with only a password, and as someone else.

**Every page is rendered per request** so that each script carries a one-time key and nothing else can run. The cost is measured in the README. The content itself is remembered until something is saved in the admin.

**Pictures of projects are files in `public/`,** not uploads. An upload service is one more account and cost, for a handful of pictures.

**Known: four moderate `npm audit` notes** come from the build tool of drizzle-kit. It runs only on a developer's machine, never on the server.

## Phase 4

**The two new films play on every moving tier.** On the home page the strongest computers get live 3D and the rest get the film. On `/apps` and `/web-apps` everyone gets the film, so these pages carry no 3D code at all. Only the first frame is fetched on arrival; the rest follow the first scroll.

**The real dashboard comes straight after the film,** not inside its last frame. A picture that turns into live controls under the finger is hard to follow and impossible to reach by keyboard. It shows the same clinic, the same day and the same numbers as the film.

**The restyle demo is four separate layouts,** not one in four colours. What is typed stays in the visitor's own tab until they send the enquiry, and the form shows what goes along, with a button to remove it. The salon sample uses the device's own serif, so no extra font is downloaded.

**Work does not exist until a project is published.** The page answers "not found" and no menu mentions it. The first project published in the admin makes both appear.

**What the trade pages say is in `content/industries.ts`,** not in the admin. It is copy, not a business fact, and each trade's text belongs together. Health pages promise no result and tell no patient's story.

**Pricing has no estimator and no starting prices,** because no numbers have been supplied. Yearly costs, payment terms and GST each have a place on the page that appears once confirmed.

**The thumb bar stays away while the same two buttons are on screen,** and on the contact page, which is a form already.

**Links to the privacy policy and terms wait** for those pages, in Phase 5.

**New invented businesses,** always labelled as samples: Copper Comb Salon, Banyan Street Store, Stillwater Physiotherapy, Little Fern Clinic. The handwriting font Caveat only appears in the photographed register and is never sent to visitors.

**The five-minute timer is out of `vercel.json` until launch.** Vercel's free plan refuses to deploy with it, and it has nothing to do before a database is connected. The README has the line to put back.

## Phase 5

**Nobody sees an unconfirmed fact, on the legal pages either.** They name the business, the founder, the city and the email address. The registered name, the address and GST appear once confirmed in `content/facts.ts`. The wording is plain and matches what the code does; it has not been read by a lawyer.

**The privacy page follows the settings.** With a database it lists what is stored and who holds it. Without one it says that the form only writes an email. Whoever changes what is stored, or uses another provider than Vercel, Neon and Resend, changes that page and its date.

**No time limit on enquiries is promised,** because deleting is done by hand in the admin. How long to keep an enquiry that led to nothing is the owner's decision.

**Terms cover the website, not the projects.** Who owns the code, how many rounds of changes are included and when payment is due belong in the quote, and none of it has been confirmed.

**Search engines are kept out until `NEXT_PUBLIC_SITE_URL` is set.** A preview or a half-finished copy must not compete with the real site. Setting the address is the launch switch.

**Each page has its own share picture,** drawn by `npm run render:og` and kept as a JPEG of under 60 KB, because WhatsApp drops heavy pictures. Invented businesses are labelled there too.

**Structured data repeats only what the page shows.** No ratings, no reviews, no address beyond the city. The price has no word about GST, since that is not confirmed.

**Counting visits is off until launch.** `NEXT_PUBLIC_ANALYTICS=vercel` turns on Vercel Web Analytics, which sets no cookies. Private booking addresses are never sent, and everything after the “?” is cut off.

**The home page got one more title.** On a phone, the light at the end of the loop opened onto almost a full screen of nothing. “What we make” now arrives there.

## After Phase 5: the phone on /apps

**All of the phone, always.** The film used to fill the window behind the header and the words, so on a laptop the header cut off its top, and on a short screen the words ran over it. Now header, phone and words each have their own room, and the phone is drawn as large as its room allows. A test checks seven screen sizes.

**The next app is on the back of the phone.** It used to spin all the way round between two apps, showing an empty back, in about nine pictures on a phone screen. Half a turn in many more pictures is calmer, and there is always something to read.

**Pictures go where the movement is.** The 144 pictures are spread by how far the phone moves, not evenly over the scroll, so two neighbours are never more than 6 degrees apart. The scroll itself is about a fifth shorter.

**The player blends and forgets.** All films now mix two neighbouring pictures instead of jumping from one to the next, and only the pictures around the visitor are kept unpacked. A whole film unpacked took 265 MB on a phone and 690 MB on a laptop.

## Client work

**Four projects, taken from their own repositories:** Muscle House Gym, Namma Physiotherapy Centre, Regain Physiotherapy & Rehab and Endo Dental Clinic. Repositories that call themselves demos or proposals are not shown as clients, nor are those where nothing says the business ordered the work.

**Permission decides what the public sees.** Each project in `content/projects.ts` has `permission`. While it is `false` the project appears in development and on Vercel previews only. The owner confirmed on 24 December 2026 that the clients agreed, so all four are public. Links stay out until the address was opened and found working.

**Pictures of the real thing.** Every site was started from its repository and photographed. Sections with patients' names in reviews are left out. The software is shown with its built-in sample data, and says so. The Endo Dental pictures say that the photographs are stand-ins.

**Each website scrolls inside its own window,** from its header to its footer, while the page stays still. At the end the page goes on, so nobody gets stuck. On a computer both the window and the phone in front of it scroll. On a phone only the phone version is shown, because the computer version would be too small to read, with room at both sides to scroll the page. The websites are pictures cut into pieces, so only what is looked at is fetched. Left out: the section of Namma Physiotherapy Centre that names patients.

**The admin adds to this list.** A project saved there with the same address replaces the text here and keeps the pictures.

## Cloudflare

**The owner chose Cloudflare's free plan.** It allows 10 ms of computing per visit and 3 MB of code. Building each page per visit took 12 to 16 ms, and drawing the share pictures on request put the code over the limit. So pages are made while building and the share pictures are files.

**The Cloudflare version is finished files only.** The first live deployment (25 December 2026) showed what local tests could not: every page worked, but wrong addresses, the site map and page data started the whole site engine and were refused for using too much computing (error 1102). Now `scripts/cf-pages.ts` prepares those too, and `cloudflare/worker.ts` only hands files out: 15 KB of code instead of 2,346 KB. OpenNext is no longer needed and is removed.

**The script policy stays strict.** A page made in advance cannot hold a code that is new for every visit. Instead `scripts/cf-pages.ts` lists the fingerprint of every script inside each page, and the browser runs those and the site's own files, nothing else.

**The admin, calendar and stored enquiries are not in this version.** They need a database and a server that computes for each visit, which means a paid plan or another host for that part. After every update of Next.js, run the browser tests against `npm run cf:preview -- --port 3100`: the page data follows how Next.js names its files.

**The price on the share pictures comes from `content/facts.ts`,** not from the admin. After a change there, draw them again.

## AI automations and Orbit

**AI automations are a service of their own,** at the owner's request (24 December 2026): a page, a place on the home page, in the menu, the prices and the enquiry form. The examples are prepared and say so; no AI runs on this site. The page also says what is better left to a person, and that AI makes mistakes.

**Orbit gets one hint.** The brief allowed only a footer link. The owner asked for a single clue: that something new is coming, by affordable monthly subscription. It stands once, near the end of the home page, with no features, picture, price or date. "No one else offers this price" is left out, because it cannot be shown to be true. The footer link still waits for Orbit's address.

## Launch wording and WhatsApp

**"Sample" and "invented" are gone from the pages,** at the owner's request (24 December 2026). The brief wanted demo pictures labelled, so they now say "Concept design", and the terms still say in one paragraph that those businesses are our own creations and not clients. Real client work stays on /work.

**Enquiries open WhatsApp** with the message written, in a new tab so the form stays behind it. Email is the second choice. Once a database is connected the form stores the enquiry instead.

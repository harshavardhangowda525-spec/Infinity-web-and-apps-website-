# Decisions

## Phase 1

**Links to pages from later phases.** The navigation needs Websites, Apps, Pricing, About and Book a call, but those pages belong to Phases 3 and 4, and dead links are not allowed. Each has a short, true page made from the brief's own copy. "Book a call" opens a ready-written email until the calendar exists.

**WhatsApp shows as "Email us"** until the number is confirmed.

**"Bengaluru and beyond"** is used as supplied, although clients outside Bengaluru is still unconfirmed. `npm run facts` keeps listing it.

**The camera goes through the left eye of the loop, just beside the crossing,** not the exact crossing point: metal is there, and the camera would have to pass through solid ribbon. A test proves it never touches the metal at any screen shape.

**Daylight opens inside the loop.** Night becomes day as a dawn seen through the ribbon, rather than a cross-fade.

**The section after the hero** is Scene 2's wording set as type and rules. The ribbon joins it in Phase 2, and this arrangement stays as its Still tier.

**Low tier** uses a pre-rendered picture that the scroll flies into, with a drawn line for the opening. It becomes a true scroll film when `<ScrollFilm>` arrives in Phase 2.

**High tier differs by bloom, depth of field and resolution.** "Transmission glass" in the ladder does not apply to a metal ribbon.

**Leaner libraries.** The 3D canvas uses React Three Fiber's `createRoot` instead of `<Canvas>`, so unused parts of three.js are left out. drei and Motion are not installed yet because nothing in Phase 1 needs them; the studio lighting is built in code the way drei's Lightformer does it.

**Rupee sign.** Hanken Grotesk has no ₹. A 1 KB file supplies that one character from Albert Sans. Its other digits are already tabular.

**TypeScript 6.0 and ESLint 9,** not the newest majors, because Next.js's lint rules do not support TypeScript 7 yet.

**Content Security Policy.** Framing, base address, plugins and form targets are locked down now. The strict script policy arrives in Phase 3 with the forms and admin, where it matters and can be tested together.

**Known warning.** React Three Fiber 9.8 logs that `THREE.Clock` is deprecated. It comes from the library, is harmless, and will go with its next update.

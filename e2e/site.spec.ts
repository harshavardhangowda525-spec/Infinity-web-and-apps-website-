import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import sharp from "sharp";

const pages = ["/", "/websites", "/online-shops", "/apps", "/web-apps", "/automations", "/pricing", "/guides", "/guides/website-cost-bangalore", "/guides/get-your-business-on-google", "/guides/website-or-instagram", "/guides/choose-a-website-developer", "/about", "/contact", "/book", "/for/dental-clinics", "/for/physiotherapy", "/for/gyms", "/for/salons", "/work", "/work/muscle-house", "/work/namma-physio", "/work/regain", "/work/endo-dental", "/privacy", "/terms"];
/** The picture a shared link shows. All projects use the one of Work, all guides the one of Guides. */
const card = (path: string) => (path === "/" ? "home" : path.startsWith("/work/") ? "work" : path.startsWith("/guides/") ? "guides" : path.slice(1).replace("/", "-"));
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

test("the words, the price and the links are in the HTML before any script runs", async ({ request }) => {
  const html = await (await request.get("/")).text();
  for (const words of ["Your business deserves a website people remember.", "₹10,000", "Book a call", "Mobile apps"]) {
    expect(html).toContain(words);
  }
  for (const invented of ["Kora Coffee", "Halo Fitness", "Northwind", "Lumen Clinic", "Priya Raman", "build slots"]) {
    expect(html).not.toContain(invented);
  }
});

test("the headline paints before any 3D code is requested", async ({ page }) => {
  await page.goto("/?tier=medium");
  await page.waitForSelector(".page-canvas canvas");
  const { headline, canvasCode } = await page.evaluate(() => {
    const scripts = performance.getEntriesByType("resource").filter((r) => (r as PerformanceResourceTiming).initiatorType === "script");
    const biggest = scripts.sort(
      (a, b) => (b as PerformanceResourceTiming).decodedBodySize - (a as PerformanceResourceTiming).decodedBodySize,
    )[0]!;
    return { headline: performance.getEntriesByName("first-contentful-paint")[0]!.startTime, canvasCode: biggest.startTime };
  });
  expect(canvasCode).toBeGreaterThan(headline);
});

test("every internal link leads somewhere, and nothing overflows sideways", async ({ page, request }) => {
  const seen = new Set<string>();
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of pages) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
    await expect(page.locator("h1")).toHaveCount(1);
    for (const href of await page.locator("a[href^='/']").evaluateAll((all) => all.map((a) => a.getAttribute("href")!))) {
      seen.add(href);
    }
  }
  for (const href of seen) expect((await request.get(href)).status(), href).toBe(200);
});

test("without a database there is no admin, no calendar and no timer", async ({ request }) => {
  for (const path of ["/admin", "/admin/sign-in", "/admin/enquiries", "/book/manage/anything"]) expect((await request.get(path)).status(), path).toBe(404);
  for (const path of ["/api/cron", "/admin/enquiries/export"]) expect((await request.get(path)).ok(), path).toBe(false);
  expect(await (await request.get("/book")).text()).toContain("Ask for a call by email");
});

test("the render route is not public", async ({ request }) => {
  for (const path of ["/render/hero", "/render/make", "/render/apps", "/render/web-apps", "/render/knot", "/render/screen/phone"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" } as object);
  test("shows the composed still, with no canvas and no pinned scroll", async ({ browser }) => {
    const page = await (await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } })).newPage();
    await page.goto("/");
    await expect(page.locator(".loop-picture img")).toBeVisible();
    await page.waitForTimeout(800);
    await expect(page.locator("canvas")).toHaveCount(0);
    for (const title of ["Websites", "Mobile apps", "Web apps and dashboards"]) {
      await expect(page.locator(".film-caption", { has: page.getByRole("heading", { name: title, exact: true }) })).toHaveCSS("opacity", "1");
    }
    expect(await page.locator("#hero").evaluate((el) => el.clientHeight)).toBe(900);
  });
});

test("the footer switch turns motion off and the choice is remembered", async ({ page }) => {
  await page.goto("/?tier=medium");
  await page.waitForSelector("canvas");
  const control = page.getByRole("switch", { name: "Reduce motion" });
  await expect(control).not.toBeChecked();
  await control.click();
  await expect(control).toBeChecked();
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.reload();
  await expect(control).toBeChecked();
  expect(await page.locator("html").getAttribute("data-tier")).toBe("still");
});

test("scrolling through the loop turns night into day, and back", async ({ page }) => {
  await page.goto("/?tier=low");
  const header = page.locator(".site-header");
  // The scene gets its full height, and the page its motion, a moment after opening.
  await expect.poll(() => page.evaluate(() => document.getElementById("hero")!.offsetHeight / innerHeight)).toBeGreaterThan(1.5);
  await expect(page.locator("[data-reached]").first()).toBeAttached();
  const end = await page.evaluate(() => document.getElementById("hero")!.offsetHeight - innerHeight);
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), end * 0.9);
  await expect(header).toHaveAttribute("data-ground", "bone");
  await expect(page.locator(".hero-words")).toBeHidden();
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(page.locator(".hero-words")).toBeVisible();
  await expect(header).toHaveAttribute("data-ground", "ink");
});

test("on a phone the menu and the thumb bar work", async ({ browser }) => {
  const page = await (await browser.newContext(phone)).newPage();
  await page.goto("/?tier=low");
  const bar = page.locator(".thumb-bar");
  await expect(bar).toBeHidden();
  await page.getByRole("button", { name: "Menu" }).tap();
  const menu = page.getByRole("dialog");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await page.getByRole("link", { name: "See apps" }).scrollIntoViewIfNeeded();
  await expect(bar).toBeVisible();
  await page.getByRole("button", { name: "Menu" }).evaluate((el: HTMLElement) => el.click());
  await menu.getByRole("link", { name: "Pricing" }).tap();
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(menu).toBeHidden();
});

test("the keyboard reaches the skip link first and focus is visible", async ({ page }) => {
  await page.goto("/?tier=still");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

const toFilm = (page: import("@playwright/test").Page, progress: number) =>
  page.evaluate((p) => {
    const film = document.querySelector<HTMLElement>(".film")!;
    const top = film.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (film.offsetHeight - innerHeight) * p, behavior: "instant" });
  }, progress);

for (const [name, viewport, last] of [
  ["desktop", { width: 1440, height: 900 }, 119],
  ["phone", { width: 390, height: 844 }, 71],
] as const) {
  test(`the ${name} film loads when it is close, follows the scroll and shows one caption at a time`, async ({ page }) => {
    const asked: string[] = [];
    page.on("request", (request) => request.url().includes("/films/") && asked.push(request.url()));
    await page.setViewportSize(viewport);
    await page.goto("/?tier=low");
    await page.waitForTimeout(600);
    expect(asked, "nothing is fetched at the top of the page").toHaveLength(0);

    const canvas = page.locator(".film-canvas");
    for (const [progress, title, from, to] of [
      [0.15, "Websites", 0.05, 0.4],
      [0.5, "Mobile apps", 0.4, 0.75],
      [1, "Web apps and dashboards", 1, 1],
    ] as const) {
      await toFilm(page, progress);
      await expect.poll(async () => Number(await canvas.getAttribute("data-frame"))).toBeGreaterThanOrEqual(Math.floor(from * last));
      expect(Number(await canvas.getAttribute("data-frame"))).toBeLessThanOrEqual(Math.ceil(to * last));
      await expect
        .poll(() => page.locator(".film-caption").evaluateAll((all) => all.filter((el) => Number(getComputedStyle(el).opacity) > 0.5).map((el) => el.querySelector("h3")!.textContent)))
        .toEqual([title]);
    }
    expect(asked.every((url) => url.includes(`/films/make/${name}/`))).toBe(true);
    expect(asked.map((url) => url.slice(-8, -5)).slice(0, 3)).toEqual(["000", "008", "016"]);
  });
}

test("before and after can be compared by keyboard and by pointer", async ({ page }) => {
  await page.goto("/?tier=still");
  const slider = page.getByRole("slider", { name: /Compare/ });
  await slider.scrollIntoViewIfNeeded();
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveValue("51");
  const box = (await slider.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.2, box.y + box.height * 0.3);
  expect(Number(await slider.inputValue())).toBeLessThan(35);
  await expect(page.locator(".compare")).toHaveAttribute("style", new RegExp(`--edge:\\s*${await slider.inputValue()}%`));
});

test("questions open by keyboard, and unconfirmed answers stay out", async ({ page }) => {
  await page.goto("/?tier=still");
  const question = page.locator("summary", { hasText: "How much does a website cost?" });
  await question.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("A standard business website is ₹10,000.")).toBeVisible();
  await expect(page.getByText("Do you work outside Bengaluru?")).toHaveCount(0);
  await expect(page.getByText("What you get")).toHaveCount(0);
  await expect(page.locator(".pending")).toHaveCount(0);
});

test("the enquiry form explains what is missing, keeps what was typed, and is honest about sending", async ({ page }) => {
  await page.context().route("https://wa.me/**", (route) => route.fulfill({ contentType: "text/html", body: "WhatsApp" }));
  await page.goto("/?tier=low");
  const send = page.getByRole("button", { name: "Send on WhatsApp" });
  await page.getByLabel("Name", { exact: true }).fill("Asha Rao");
  await send.click();
  await expect(page.getByLabel("Phone or WhatsApp")).toBeFocused();
  await expect(page.getByLabel("Phone or WhatsApp")).toHaveAccessibleDescription(/at least 10 digits/);
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Asha Rao");
  await page.getByLabel("Phone or WhatsApp").fill("98765 43210");
  await page.getByLabel("Business name").fill("Test Clinic");
  await page.getByLabel("What you need").selectOption("Website");
  await page.getByRole("checkbox").check();
  const [chat] = await Promise.all([page.waitForEvent("popup"), send.click()]);
  await chat.waitForURL(/^https:\/\/wa\.me\/916360471652\?text=/);
  const message = new URL(chat.url()).searchParams.get("text");
  for (const part of ["Asha Rao", "98765 43210", "Test Clinic", "Website"]) expect(message).toContain(part);
  await chat.close();
  const thanks = page.getByRole("heading", { name: "Thanks, Asha. One tap left." });
  await expect(thanks).toBeFocused();
  await expect(page.locator("#contact")).toHaveAttribute("data-sent", "true");
  await page.getByRole("button", { name: "Back to the form" }).click();
  await expect(page.getByLabel("Business name")).toHaveValue("Test Clinic");
});

test("the canvas follows the journey: held in the window for the loop, moving with the page for the path", async ({ page }) => {
  await page.goto("/?tier=medium");
  await page.waitForSelector(".page-canvas canvas");
  const host = page.locator(".page-canvas > div");
  await expect(host).toHaveCSS("position", "fixed");
  await page.evaluate(() => document.getElementById("steps")!.scrollIntoView({ behavior: "instant" }));
  await expect(host).toHaveCSS("position", "absolute");
  await expect(page.locator("canvas")).toHaveCount(2);
});

test("a page that does not exist says so, and leads home", async ({ page }) => {
  for (const path of ["/nothing-here", "/for/astronauts", "/work/anything"]) {
    expect((await page.goto(path))!.status(), path).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "This page got tangled." })).toBeVisible();
  }
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("the sample homepage takes the visitor's name and trade, and goes with the enquiry", async ({ page }) => {
  await page.goto("/for/gyms");
  await page.getByRole("link", { name: "See one with your name on it" }).click();
  await expect(page).toHaveURL(/\/websites\?type=gym#try$/);
  await expect(page.getByRole("radio", { name: "Gym" })).toBeChecked();
  const requests: string[] = [];
  page.on("request", (request) => ["POST", "PUT"].includes(request.method()) && requests.push(request.url()));
  await page.getByLabel("Your business name").fill("Rao & <b>Sons</b>");
  for (const kind of ["Clinic", "Salon", "Shop", "Gym"]) {
    await page.locator(".pick", { hasText: kind }).click();
    await expect(page.getByRole("img", { name: `A homepage for Rao & <b>Sons</b>, designed for a ${kind.toLowerCase()}.` })).toBeVisible();
    await expect(page.locator(".ribbon-screen")).toContainText("Rao & <b>Sons</b>");
  }
  expect(requests, "nothing leaves the browser").toEqual([]);
  await page.getByRole("button", { name: "Send it to us" }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(page.getByText("your gym homepage for Rao & <b>Sons</b>")).toBeVisible();
  await expect(page.getByLabel("Business name")).toHaveValue("Rao & <b>Sons</b>");
  await expect(page.getByLabel("What you need")).toHaveValue("Website");
  await page.reload();
  await expect(page.getByLabel("Business name")).toHaveValue("Rao & <b>Sons</b>");
  await page.getByRole("button", { name: /^Remove/ }).click();
  await expect(page.getByText("your gym homepage")).toHaveCount(0);
});

test("the longest name fits every sample on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/websites?tier=low");
  for (const name of ["Venkataramanappasrinivasamurthyandbrothers", "Sri Lakshmi Venkateshwara Physiotherapy"]) {
    await page.getByLabel("Your business name").fill(name);
    for (const kind of ["Clinic", "Gym", "Salon", "Shop"]) {
      await page.locator(".pick", { hasText: kind }).click();
      const spill = await page.locator(".restyled").evaluate((el) => [el, ...el.querySelectorAll("p, b, div")].filter((x) => x.scrollWidth > x.clientWidth + 1 && x.clientWidth > 0 && getComputedStyle(x).display !== "inline").map((x) => x.className));
      expect(spill, `${name}, ${kind}`).toEqual([]);
    }
  }
});

test("the dashboard answers to the keyboard", async ({ page }) => {
  await page.goto("/web-apps?tier=still");
  const total = page.locator("dd").first();
  await expect(total).toHaveText("12");
  await page.getByLabel("Treatment").selectOption("Braces");
  await expect(total).toHaveText("2");
  await expect(page.getByRole("list", { name: "Appointments today" }).getByRole("listitem")).toHaveCount(2);
  await page.getByRole("radio", { name: "Day" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Month" })).toBeChecked();
  await expect(page.locator(".chart-bar")).toHaveCount(31);
  await expect(page.locator("#try").getByText("Concept dashboard")).toBeVisible();
});

for (const [path, film, heading, last] of [
  ["/apps", "apps", "Ordering", 143],
  ["/web-apps", "web-apps", "Now one", 119],
] as const) {
  test(`${path} opens on its film, and on a still when motion is reduced`, async ({ page, browser }) => {
    const asked: string[] = [];
    page.on("request", (request) => request.url().includes("/films/") && asked.push(request.url()));
    await page.goto(`${path}?tier=low`);
    await expect.poll(() => asked.length).toBeGreaterThan(0);
    expect(asked[0]).toContain(`/films/${film}/desktop/000`);
    await expect(page.locator("h1")).toBeVisible();
    await toFilm(page, 1);
    await expect.poll(async () => Number(await page.locator(".film-canvas").getAttribute("data-frame"))).toBe(last);
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();

    const calm = await (await browser.newContext({ reducedMotion: "reduce" })).newPage();
    const frames: string[] = [];
    calm.on("request", (request) => request.url().includes("/films/") && frames.push(request.url()));
    await calm.goto(path);
    await calm.waitForTimeout(600);
    await expect(calm.locator(".still-only img").first()).toBeVisible();
    await expect(calm.locator(".film-caption", { has: calm.getByRole("heading", { name: heading, exact: true }) })).toHaveCSS("opacity", "1");
    expect(frames).toEqual([]);
  });
}

test("the phone on /apps is always seen whole: clear of the header, the words and the buttons", async ({ page }) => {
  for (const [width, height] of [[360, 560], [390, 664], [390, 844], [820, 1180], [844, 390], [1366, 650], [1440, 900]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/apps?tier=low");
    await expect(page.locator(".film-canvas")).toHaveAttribute("data-frame", /\d/);
    for (const progress of [0, 0.3, 0.55, 0.9]) {
      await toFilm(page, progress);
      await expect.poll(() => page.locator(".film-caption").evaluateAll((all) => all.filter((el) => getComputedStyle(el).opacity === "1").length)).toBe(1);
      await page.waitForTimeout(400);
      const room = await page.evaluate(() => {
        const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
        const film = box(".film-canvas");
        const words = [...document.querySelectorAll(".film-caption > div:not(.still-only)")]
          .filter((el) => getComputedStyle(el.parentElement!).opacity === "1")
          .map((el) => el.getBoundingClientRect());
        const wide = innerWidth > innerHeight;
        const bar = getComputedStyle(document.querySelector(".thumb-bar")!).display === "none" ? innerHeight : box(".thumb-bar").top;
        return {
          top: film.top - box(".site-header").height,
          bottom: innerHeight - film.bottom,
          words: wide ? film.left - Math.max(...words.map((w) => w.right)) : Math.min(...words.map((w) => w.top)) - film.bottom,
          last: bar - Math.max(...words.map((w) => w.bottom)),
          height: film.height,
        };
      });
      const where = `${width}×${height} at ${progress}`;
      expect(room.top, where).toBeGreaterThanOrEqual(-1);
      expect(room.bottom, where).toBeGreaterThanOrEqual(0);
      expect(room.words, where).toBeGreaterThanOrEqual(0);
      expect(room.last, where).toBeGreaterThanOrEqual(0);
      expect(room.height, where).toBeGreaterThan(200);
    }
  }
});

test("no words lie on top of other words, at tablet and small laptop widths", async ({ page }) => {
  for (const width of [768, 820, 1024, 1180]) {
    await page.setViewportSize({ width, height: 1180 });
    for (const path of ["/pricing", "/about", "/contact", "/for/physiotherapy"]) {
      await page.goto(`${path}?tier=still`);
      const clashes = await page.evaluate(() => {
        const words = [...document.querySelectorAll<HTMLElement>("main h1, main h2, main h3, main p, main dt, main dd, main a, main label, footer p, footer a")]
          .filter((el) => !el.closest(".trap, .sr-only") && el.checkVisibility() && el.textContent!.trim())
          .map((el) => {
            const range = document.createRange();
            range.selectNodeContents(el);
            return { el, box: range.getBoundingClientRect() };
          });
        return words.flatMap(({ el, box: a }, i) =>
          words.slice(i + 1).filter(({ el: other, box: b }) => !el.contains(other) && !other.contains(el) && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 6).map(({ el: other }) => `${el.textContent!.trim().slice(0, 30)} / ${other.textContent!.trim().slice(0, 30)}`),
        );
      });
      expect(clashes, `${path} at ${width}`).toEqual([]);
    }
  }
});

type Told = { title: string; description: string; canonical: string; image: string; data: Record<string, unknown>[] };
const told = (page: import("@playwright/test").Page): Promise<Told> =>
  page.evaluate(() => ({
    title: document.title,
    description: document.querySelector<HTMLMetaElement>('meta[name="description"]')!.content,
    canonical: new URL(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href).pathname,
    image: new URL(document.querySelector<HTMLMetaElement>('meta[property="og:image"]')!.content).pathname,
    data: [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) => JSON.parse(script.textContent!)),
  }));

test("every page has its own title, description, address and structured data", async ({ page }) => {
  const seen = new Set<string>();
  for (const path of pages) {
    await page.goto(`${path}?ref=someone&tier=still`);
    const { title, description, canonical, image, data } = await told(page);
    for (const text of [title, description]) {
      expect(seen.has(text), `${path}: ${text}`).toBe(false);
      seen.add(text);
    }
    expect(description.length, `${path}: ${description}`).toBeLessThanOrEqual(165);
    // Google cuts the end of a long title, so what people search for has to come first.
    expect(title.replace(" | Infinity Web and Apps", "").length, title).toBeLessThanOrEqual(60);
    if (/^\/(websites|online-shops|apps|web-apps|automations|pricing|for\/.*)?$/.test(path)) expect(title, path).toContain("Bangalore");
    expect(canonical).toBe(path);
    expect(image).toBe(`/og/${card(path)}.jpg`);
    const types = data.map((item) => item["@type"]);
    expect(types).toContain(path === "/" ? "ProfessionalService" : "BreadcrumbList");
    expect(types.includes("FAQPage"), path).toBe((await page.locator("details.question").count()) > 0);
    expect(types.includes("Person")).toBe(path === "/about");
    expect(JSON.stringify(data)).not.toMatch(/rating|review/i);
    const faq = data.find((item) => item["@type"] === "FAQPage") as { mainEntity: { name: string }[] } | undefined;
    if (faq) expect(faq.mainEntity.map(({ name }) => name)).toEqual(await page.locator("details.question h3").allTextContents());
  }
});

test("each link has a picture that WhatsApp will take", async ({ request }) => {
  for (const path of pages) {
    const answer = await request.get(`/og/${card(path)}.jpg`);
    expect(answer.headers()["content-type"], path).toBe("image/jpeg");
    const picture = await answer.body();
    expect(picture.length, path).toBeLessThan(150_000);
    expect(await sharp(picture).metadata()).toMatchObject({ width: 1200, height: 630 });
  }
  for (const path of ["/og/nothing", "/og/nothing.jpg"]) expect((await request.get(path)).status(), path).toBe(404);
});

test("search engines get a map of every page, and only the real address invites them", async ({ request }) => {
  const map = await (await request.get("/sitemap.xml")).text();
  const listed = [...map.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url!).pathname);
  expect(listed.toSorted()).toEqual(pages.toSorted());
  expect(await (await request.get("/robots.txt")).text()).toMatch(/Sitemap: http.*\/sitemap\.xml/);
  const summary = await (await request.get("/llms.txt")).text();
  expect(summary).toContain("Standard business website: ₹10,000");
  expect(summary).not.toMatch(/undefined|null|\{price\}/);
  const pricing = await (await request.get("/pricing")).text();
  const real = pricing.includes('<link rel="canonical" href="https://infinitywebandapps.in/pricing"/>');
  expect(pricing.includes('<meta name="robots" content="noindex, nofollow"/>')).toBe(!real);
  for (const icon of ["/favicon.ico", "/apple-icon.png", "/icon.svg"]) expect((await request.get(icon)).status(), icon).toBe(200);
});

test("the legal pages say only what is true today", async ({ page }) => {
  await page.goto("/privacy");
  await expect(page.getByText("This website keeps no copy.", { exact: false })).toBeVisible();
  await expect(page.getByText("Neon", { exact: false })).toHaveCount(0);
  for (const path of ["/privacy", "/terms"]) {
    await page.goto(path);
    await expect(page.getByText("run by Harshavardhan Gowda in Bengaluru, India.")).toBeVisible();
    await expect(page.getByText("Waiting for you")).toHaveCount(0);
  }
  await page.goto("/contact");
  await expect(page.getByRole("link", { name: /How we handle your details/ })).toHaveAttribute("href", "/privacy");
});

for (const [name, viewport] of [["phone", { width: 390, height: 844 }], ["desktop", { width: 1440, height: 900 }]] as const) {
  test(`no page has an accessibility fault that a machine can find, ${name}`, async ({ browser }) => {
    test.setTimeout(90_000);
    // axe runs its own script, which the site's policy rightly refuses.
    const page = await (await browser.newContext({ viewport, reducedMotion: "reduce", bypassCSP: true })).newPage();
    for (const path of [...pages, "/nothing-here"]) {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(" ")).join(", ")}`), path).toEqual([]);
    }
  });
}

test("the menu keeps the call button on one line on a tablet", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/pricing?tier=low");
  const button = (await page.locator("header nav .button").boundingBox())!;
  expect(button.height).toBeLessThan(56);
  expect(button.x + button.width).toBeLessThanOrEqual(768);
});

test("nothing reads as a placeholder, and WhatsApp is offered on every page", async ({ request }) => {
  for (const path of pages) {
    const html = (await (await request.get(path)).text()).replace(/<script[\s\S]*?<\/script>/g, "");
    expect(html, path).not.toMatch(/\bsample|\binvented|placeholder text|stand-in|demo version|00000|lorem/i);
    expect(html, path).toContain("https://wa.me/916360471652");
  }
});

test("moving from page to page loads only what is new, and an unknown address in between is a 404", async ({ page, request }) => {
  await page.goto("/pricing?tier=low");
  await page.evaluate(() => Object.assign(window, { stayed: true }));
  for (const [link, heading] of [["AI", "Hand over the work"], ["Work", ""], ["Pricing", "One price"]] as const) {
    await page.locator("header nav").getByRole("link", { name: link, exact: true }).click();
    await expect(page.locator("h1")).toContainText(heading);
    await expect(page.locator(`header nav a[aria-current="page"]`).first()).toHaveText(link);
  }
  expect(await page.evaluate(() => "stayed" in window), "no full reload").toBe(true);
  expect((await request.get("/_not-found")).status()).toBe(404);
  expect((await request.get("/work/", { maxRedirects: 0 })).status()).toBe(308);
});

test("AI automations: choosing a job shows what is left to do, and says these are examples", async ({ page }) => {
  await page.goto("/automations?tier=low");
  await expect(page.getByText("A new line in your expenses")).toBeVisible();
  await page.locator(".pick", { hasText: "The day ends" }).click();
  await expect(page.getByText("Your day, in one message at 8 pm")).toBeVisible();
  await expect(page.getByText("A new line in your expenses")).toHaveCount(0);
  await expect(page.getByText("Three examples of what we can build.")).toBeVisible();
});

test("Orbit is hinted at once, on the home page, and nowhere else", async ({ request }) => {
  for (const path of pages) {
    const seen = (await (await request.get(path)).text()).replace(/<script[\s\S]*?<\/script>/g, "").match(/called Orbit/g)?.length ?? 0;
    expect(seen, path).toBe(path === "/" ? 1 : 0);
  }
});

test("client work: the wheel scrolls the website in its window, and the page only once its end is reached", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/work?tier=medium");
  const site = page.locator(".site-computer").first();
  await site.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const inside = () => site.evaluate((el) => el.scrollTop);
  const outside = () => page.evaluate(() => scrollY);
  const before = await outside();
  await site.hover();
  for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 300);
  await expect.poll(inside).toBeGreaterThan(1200);
  expect(await outside()).toBe(before);
  // The end of the client's website can be reached, and from there the page goes on.
  await site.evaluate((el) => (el.scrollTop = el.scrollHeight));
  await page.waitForTimeout(400);
  for (let i = 0; i < 4; i++) await page.mouse.wheel(0, 300);
  await expect.poll(outside).toBeGreaterThan(before + 200);
  // By keyboard.
  await site.evaluate((el) => (el.scrollTop = 0));
  await site.focus();
  await page.keyboard.press("PageDown");
  await expect.poll(inside).toBeGreaterThan(200);
});

test("client work on a phone: a thumb scrolls the phone version, and there is room beside it for the page", async ({ browser }) => {
  const page = await (await browser.newContext(phone)).newPage();
  await page.goto("/work?tier=low");
  const site = page.locator(".site-handheld").first();
  await site.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForTimeout(400);
  const box = (await site.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(24);
  const before = await page.evaluate(() => scrollY);
  const touch = await page.context().newCDPSession(page);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2 + 120;
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let i = 1; i <= 15; i++) {
    await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - i * 20 }] });
    await page.waitForTimeout(16);
  }
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(() => site.evaluate((el) => el.scrollTop)).toBeGreaterThan(200);
  expect(await page.evaluate(() => scrollY)).toBe(before);
  await expect(page.locator(".site-computer").first()).toBeHidden();
});

test("every project has a page whose pictures load, and nothing runs off a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/work");
  const paths = await page.locator(".work-item a[href^='/work/']").evaluateAll((all) => all.map((el) => el.getAttribute("href")!));
  expect(paths).toHaveLength(4);
  for (const path of ["/work", ...paths]) {
    await page.goto(path);
    for (const picture of await page.locator("main img:visible").all()) {
      await picture.scrollIntoViewIfNeeded();
      await expect.poll(() => picture.evaluate((el: HTMLImageElement) => el.naturalWidth), { message: path }).toBeGreaterThan(0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${path} ${id} ${nodes[0]?.html}`)).toEqual([]);
  }
});

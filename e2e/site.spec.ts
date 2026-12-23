import { expect, test } from "@playwright/test";

const pages = ["/", "/websites", "/apps", "/web-apps", "/pricing", "/about", "/book"];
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
  for (const path of ["/render/hero", "/render/make", "/render/screen/phone"]) {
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
  await page.waitForTimeout(500);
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
        .poll(() => page.locator(".film-caption").evaluateAll((all) => all.filter((el) => Number(getComputedStyle(el).opacity) > 0.5).map((el) => el.querySelector("h2")!.textContent)))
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
  await page.goto("/?tier=low");
  const send = page.getByRole("button", { name: "Send enquiry" });
  await page.getByLabel("Name", { exact: true }).fill("Asha Rao");
  await send.click();
  await expect(page.getByLabel("Phone or WhatsApp")).toBeFocused();
  await expect(page.getByLabel("Phone or WhatsApp")).toHaveAccessibleDescription(/at least 10 digits/);
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Asha Rao");
  await page.getByLabel("Phone or WhatsApp").fill("98765 43210");
  await page.getByLabel("Business name").fill("Test Clinic");
  await page.getByLabel("What you need").selectOption("Website");
  await page.getByRole("checkbox").check();
  await send.click();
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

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
  await page.waitForSelector("canvas");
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

test("the render route is not public", async ({ request }) => {
  expect((await request.get("/render/loop")).status()).toBe(404);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" } as object);
  test("shows the composed still, with no canvas and no pinned scroll", async ({ browser }) => {
    const page = await (await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } })).newPage();
    await page.goto("/");
    await expect(page.locator(".loop-picture img")).toBeVisible();
    await page.waitForTimeout(800);
    await expect(page.locator("canvas")).toHaveCount(0);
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

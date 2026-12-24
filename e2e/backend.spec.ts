import { createOTP } from "@better-auth/utils/otp";
import { base32 } from "@better-auth/utils/base32";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { cronSecret, ownerLogin, post } from "./addresses";

// One story in one database, told in order.
test.describe.configure({ mode: "serial" });

type Mail = { to: string[]; subject: string; html: string; text: string; attachments?: unknown[] };
const mail = async () => (await (await fetch(post)).json()) as Mail[];
const mailTo = async (address: string) => (await mail()).filter(({ to }) => to[0] === address);

/** Each visitor has their own address, so nobody uses up another's five tries an hour. */
let visitors = 0;
async function visitor(browser: Browser, options: Parameters<Browser["newContext"]>[0] = {}) {
  const context = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": `203.0.113.${++visitors}` }, ...options });
  return context.newPage();
}

async function fill(page: Page, name: string, phone: string, business: string) {
  await page.getByLabel("Name", { exact: true }).fill(name);
  await page.getByLabel("Phone or WhatsApp").fill(phone);
  await page.getByLabel("Business name").fill(business);
  await page.getByLabel("What you need").selectOption("Website");
  await page.getByRole("checkbox").check();
  // Forms sent faster than a person can type are refused.
  await page.waitForTimeout(3000);
}

let owner: Page;
let secret = "";
let backup = "";
const code = () => createOTP(new TextDecoder().decode(base32.decode(secret))).totp();
const adminPages = ["/admin", "/admin/enquiries", "/admin/enquiries/new", "/admin/calendar", "/admin/content", "/admin/numbers", "/admin/two-factor"];

test("no page breaks its own script policy, and every page has one", async ({ page }) => {
  const broken: string[] = [];
  page.on("console", (message) => /Content.Security.Policy|Refused to/i.test(message.text()) && broken.push(message.text()));
  page.on("pageerror", (error) => broken.push(error.message));
  for (const path of ["/", "/book", "/pricing", "/websites", "/apps", "/web-apps", "/contact", "/for/salons", "/privacy", "/nothing-here", "/admin/sign-in"]) {
    const response = (await page.goto(path, { waitUntil: "networkidle" }))!;
    const policy = response.headers()["content-security-policy"]!;
    expect(policy, path).toMatch(/script-src 'self' 'nonce-[\w+/=]{20,}' 'strict-dynamic';/);
    expect(policy).not.toMatch(/unsafe-eval|script-src[^;]*unsafe-inline/);
  }
  expect(broken).toEqual([]);
});

test("with its own address the site may be listed, private pages may not, and the privacy page names who stores what", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await page.goto("/admin/sign-in");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await page.goto("/privacy");
  await expect(page.getByText("Neon holds the database", { exact: false })).toBeVisible();
  await expect(page.getByText("This website keeps no copy.", { exact: false })).toHaveCount(0);
});

test("an enquiry needs consent, is stored, and reaches the owner with where it came from", async ({ browser }) => {
  const page = await visitor(browser);
  await page.goto("/?ref=clinic-12&tier=still");
  await page.goto("/pricing");
  await page.goto("/?tier=still");
  await fill(page, "Asha <b>Rao</b>", "98765 43210", "Rao Clinic");
  await page.getByRole("checkbox").uncheck();
  const send = page.getByRole("button", { name: "Send enquiry" });
  await send.click();
  await expect(page.getByRole("checkbox")).toBeFocused();
  await page.getByRole("checkbox").check();
  await send.click();
  await expect(page.getByRole("heading", { name: "Thanks, Asha. We have your message and will reply within one working day." })).toBeFocused();
  await expect.poll(async () => (await mailTo(ownerLogin.email)).length).toBe(1);
  const [news] = await mailTo(ownerLogin.email);
  expect(news!.html).toContain("Rao Clinic");
  expect(news!.html).toContain("Asha &lt;b&gt;Rao&lt;/b&gt;");
  expect(news!.html).not.toContain("<b>Rao</b>");
});

test("with email down the visitor is still thanked, and nothing is lost", async ({ browser }) => {
  await fetch(`${post}/down`);
  const page = await visitor(browser);
  await page.goto("/?tier=still");
  await fill(page, "Bala", "98765 43211", "Bala Stores");
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByRole("heading", { name: /^Thanks, Bala\. We have your message/ })).toBeVisible();
  await page.waitForTimeout(500);
  expect(await mailTo(ownerLogin.email)).toHaveLength(1);
  await fetch(`${post}/up`);
  // The owner sends it from the admin, below.
});

test("a sample from the demo arrives with the enquiry, and so does the page an email sent them to", async ({ browser }) => {
  const page = await visitor(browser);
  await page.goto("/for/dental-clinics?ref=dental-7");
  await page.getByRole("link", { name: "See one with your name on it" }).click();
  await page.getByLabel("Your business name").fill("Farah Dental");
  await page.getByRole("button", { name: "Send it to us" }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await page.getByLabel("Name", { exact: true }).fill("Farah");
  await page.getByLabel("Phone or WhatsApp").fill("98765 43215");
  await page.getByRole("checkbox").check();
  await page.waitForTimeout(3000);
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByRole("heading", { name: /^Thanks, Farah\. We have your message/ })).toBeVisible();
  const about = async () => (await mailTo(ownerLogin.email)).filter(({ html }) => html.includes("Farah Dental"));
  await expect.poll(async () => (await about()).length).toBe(1);
  expect((await about())[0]!.text).toMatch(/Clinic homepage/);
  expect((await about())[0]!.text).toMatch(/dental-7/);
  // Sent once, it does not follow them into the next enquiry.
  await page.goto("/contact");
  await expect(page.getByText("your clinic homepage")).toHaveCount(0);
});

test("the server refuses what the page would never send", async ({ browser }) => {
  const page = await visitor(browser);
  await page.goto("/?tier=still");
  await fill(page, "Bot", "98765 43299", "Spam");
  await page.locator(".trap input").evaluate((input: HTMLInputElement) => (input.value = "http://spam"));
  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.locator(".form-problem")).toBeVisible();
  await expect(page.getByLabel("Business name")).toHaveValue("Spam");
});

test("two people choose the same time: one gets it, the other keeps what they typed", async ({ browser }) => {
  const [first, second] = [await visitor(browser), await visitor(browser)];
  for (const page of [first, second]) await page.goto("/book");
  const slots = first.locator("input[name=slot]");
  await first.locator("input[name=day]").nth(1).check();
  await second.locator("input[name=day]").nth(1).check();
  const slot = (await slots.nth(3).getAttribute("value"))!;
  for (const page of [first, second]) await page.locator(`input[value="${slot}"]`).check();
  await Promise.all([fill(first, "Chitra", "98765 43212", "Chitra Yoga"), fill(second, "Dev", "98765 43213", "Dev Foods")]);
  for (const page of [first, second]) await page.getByLabel("Email (optional)").fill(page === first ? "chitra@example.com" : "dev@example.com");
  await Promise.all([first, second].map((page) => page.getByRole("button", { name: /^Book / }).click()));

  const booked = (page: Page) => page.getByRole("heading", { name: /Your call is booked/ });
  const refused = (page: Page) => page.getByText("Someone has just taken that time.");
  await expect.poll(async () => (await booked(first).count()) + (await booked(second).count())).toBe(1);
  await expect.poll(async () => (await refused(first).count()) + (await refused(second).count())).toBe(1);
  const [winner, loser] = (await booked(first).count()) ? [first, second] : [second, first];
  await expect(loser.getByLabel("Name", { exact: true })).toHaveValue(loser === second ? "Dev" : "Chitra");
  await expect(loser.locator(`input[value="${slot}"]`)).toHaveCount(0);

  // The private page: calendar file, move, cancel.
  const address = winner === first ? "chitra@example.com" : "dev@example.com";
  await expect.poll(async () => (await mailTo(address)).length).toBe(1);
  await winner.getByRole("link", { name: "Move or cancel" }).click();
  await winner.waitForURL(/\/book\/manage\/[^/]{20,}$/);
  await expect(winner.getByRole("heading", { name: "Your call is booked" })).toBeVisible();
  expect((await mailTo(address))[0]!.text).toContain(new URL(winner.url()).pathname);
  const file = await winner.request.get(`${winner.url()}/call.ics`);
  expect(file.headers()["content-type"]).toContain("text/calendar");
  expect(await file.text()).toContain("BEGIN:VEVENT");
  await winner.getByRole("button", { name: "Move the call" }).click();
  await winner.locator("input[name=slot]").last().check();
  await winner.getByRole("button", { name: /^Move to/ }).click();
  await expect(winner.getByText("Your call has a new time.")).toBeVisible();
  await expect.poll(async () => (await mailTo(address)).length).toBe(2);

  // The old time is free again for the one who missed it.
  const third = await visitor(browser);
  await third.goto("/book");
  await third.locator("input[name=day]").nth(1).check();
  await expect(third.locator(`input[value="${slot}"]`)).toHaveCount(1);

  await winner.getByRole("button", { name: "Cancel the call" }).click();
  await winner.getByRole("button", { name: "Yes, cancel it" }).click();
  await expect(winner.getByRole("heading", { name: "This call is cancelled" })).toBeVisible();
  expect((await winner.request.get("/book/manage/not-a-real-token")).status()).toBe(404);
});

test("signed out, no admin page, export or timer gives anything away", async ({ request }) => {
  for (const path of adminPages) {
    const answer = await request.get(path, { maxRedirects: 0 });
    const body = await answer.text();
    expect(answer.status() === 307 || body.includes("/admin/sign-in"), path).toBe(true);
    for (const private_ of ["Rao Clinic", "Bala", "98765", "43210"]) expect(body, path).not.toContain(private_);
  }
  const file = await request.get("/admin/enquiries/export");
  expect(file.status()).toBe(401);
  expect(await file.text()).toBe("Not allowed");
  expect((await request.get("/api/cron")).status()).toBe(401);
  expect((await request.get("/api/cron", { headers: { authorization: "Bearer wrong" } })).status()).toBe(401);
  expect((await request.get("/api/cron", { headers: { authorization: `Bearer ${cronSecret}` } })).status()).toBe(200);
});

test("the owner signs in, and must set up two-factor before seeing anything", async ({ browser }) => {
  owner = await visitor(browser, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await owner.goto("/admin");
  await expect(owner).toHaveURL(/sign-in$/);
  await owner.getByLabel("Email").fill(ownerLogin.email);
  await owner.getByLabel("Password").fill("not the password");
  await owner.getByRole("button", { name: "Continue" }).click();
  await expect(owner.getByText("do not match")).toBeVisible();
  await owner.getByLabel("Password").fill(ownerLogin.password);
  await owner.getByRole("button", { name: "Continue" }).click();
  await expect(owner).toHaveURL(/two-factor$/);
  await owner.goto("/admin/enquiries");
  await expect(owner).toHaveURL(/two-factor$/);
  await owner.getByLabel("Your password again").fill(ownerLogin.password);
  await owner.getByRole("button", { name: "Start" }).click();
  await expect(owner.getByAltText(/authenticator/)).toBeVisible();
  secret = (await owner.locator("strong.break-all").textContent())!;
  backup = (await owner.locator("[data-backup-codes] li").first().textContent())!;
  await owner.getByLabel("6-digit code").fill(await code());
  await owner.getByRole("button", { name: "Finish" }).click();
  await expect(owner).toHaveURL(/\/admin$/);
  await expect(owner.getByRole("heading", { name: "New enquiries" })).toBeVisible();
});

test("a waiting message can be sent again, and an enquiry worked through on a phone", async () => {
  // The timer above may already have delivered it; either way it arrives once.
  const retry = owner.getByRole("button", { name: "Try again now" });
  if (await retry.count()) await retry.tap();
  await expect.poll(async () => (await mailTo(ownerLogin.email)).filter(({ html }) => html.includes("Bala Stores")).length).toBe(1);

  await owner.getByRole("link", { name: "Enquiries", exact: true }).tap();
  await owner.getByLabel("Search").fill("clinic");
  await owner.getByRole("button", { name: "Show" }).tap();
  await expect(owner.getByText("1 enquiry", { exact: true })).toBeVisible();
  await owner.getByRole("link", { name: /Rao Clinic/ }).first().tap();
  await expect(owner.getByText("email, ref clinic-12")).toBeVisible();
  await owner.getByLabel("Status").selectOption("won");
  await owner.getByRole("button", { name: "Save status" }).tap();
  await expect(owner.getByText("New to Won")).toBeVisible();
  await owner.getByLabel("Notes, only for you").fill("Wants to start in January");
  await owner.getByRole("button", { name: "Save notes" }).tap();
  await expect(owner.getByText("Notes changed: Wants to start in January")).toBeVisible();

  const file = await (await owner.request.get("/admin/enquiries/export?status=won")).text();
  expect(file).toContain("Rao Clinic");
  expect(file).not.toContain("Bala");
  await owner.goto("/admin/numbers");
  await expect(owner.getByRole("row", { name: /^email 2 1 50%/ })).toBeVisible();
});

test("an enquiry is added by hand and deleted for good", async () => {
  await owner.goto("/admin/enquiries/new");
  await owner.getByLabel("Name", { exact: true }).fill("Esha");
  await owner.getByLabel("Phone", { exact: true }).fill("98765 43214");
  await owner.getByLabel("Business name").fill("Esha Tailors");
  await owner.getByRole("button", { name: "Add", exact: true }).tap();
  await expect(owner.getByRole("heading", { name: "Esha Tailors" })).toBeVisible();
  owner.once("dialog", (dialog) => dialog.accept());
  await owner.getByRole("button", { name: "Delete this person's details" }).tap();
  await expect(owner).toHaveURL(/\/admin\/enquiries$/);
  await expect(owner.getByText("Esha Tailors")).toHaveCount(0);
});

test("what the owner saves is on the site for the next visitor, and permission comes before publishing", async ({ browser }) => {
  const page = await visitor(browser);
  await page.goto("/?tier=still");
  await expect(page.locator("a[href*='wa.me/916360471652']").first()).toBeAttached();
  await owner.goto("/admin/content");
  await owner.getByLabel("WhatsApp number").fill("+91 98765 00000");
  await owner.getByLabel("Price of a standard website, in rupees").fill("12,500");
  await owner.getByRole("button", { name: "Save", exact: true }).tap();
  await expect(owner.getByText("Saved. The site shows it now.")).toBeVisible();
  await page.goto("/?tier=still");
  await expect(page.locator("a[href*='wa.me/919876500000']").first()).toBeAttached();
  await expect(page.locator("a[href*='wa.me/916360471652']")).toHaveCount(0);
  await expect(page.getByText("₹12,500").first()).toBeVisible();
  await expect(page.getByText("₹10,000")).toHaveCount(0);
  const offer = await page.locator('script[type="application/ld+json"]').first().textContent();
  expect(JSON.parse(offer!)).toMatchObject({ makesOffer: { price: "12500", priceCurrency: "INR" } });
  expect(await (await page.request.get("/llms.txt")).text()).toContain("Standard business website: ₹12,500");

  await owner.getByText("Add a testimonial").tap();
  await owner.getByLabel("Their words").last().fill("It just works.");
  await owner.locator("#person-new-testimonial").fill("Esha");
  await owner.locator("#business-new-testimonial").fill("Esha Tailors");
  await owner.getByText("Show on the site").last().tap();
  await owner.getByRole("button", { name: "Save testimonial" }).tap();
  await expect(owner.getByText("write down who gave permission")).toBeVisible();
  await expect(owner.getByLabel("Their words").last()).toHaveValue("It just works.");
});

test("a project saved in the admin joins the client work, and leaves it when deleted", async ({ browser }) => {
  const page = await visitor(browser);
  const work = page.getByRole("banner").getByRole("link", { name: "Work", exact: true });
  await page.goto("/work");
  await expect(page.locator(".work-item")).toHaveCount(4);
  await owner.goto("/admin/content");
  await owner.getByText("Add a project").tap();
  await owner.locator("#client-new-project").fill("Test project");
  await owner.locator("#slug-new-project").fill("test-project");
  await owner.locator("#summary-new-project").fill("A site made only for this test.");
  await owner.locator("#url-new-project").fill("https://example.com");
  const form = owner.locator("form", { has: owner.locator("#client-new-project") });
  await form.getByLabel(/permission/i).fill("Given by the test");
  await form.getByText("Show on the site").tap();
  await form.getByRole("button", { name: "Save project" }).tap();
  await expect(owner.getByText("Test project").first()).toBeVisible();

  expect(await (await page.request.get("/sitemap.xml")).text()).toContain("/work/test-project</loc>");
  await page.goto("/");
  await work.click();
  await expect(page).toHaveURL(/\/work$/);
  await page.getByRole("link", { name: /Test project/ }).click();
  await expect(page).toHaveURL(/\/work\/test-project$/);
  await expect(page.getByRole("heading", { level: 1, name: "Test project" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Visit the site" })).toHaveAttribute("href", "https://example.com");
  expect((await page.request.get("/work/another")).status()).toBe(404);

  await owner.reload();
  await owner.locator("summary", { hasText: "Test project" }).tap();
  owner.once("dialog", (dialog) => dialog.accept());
  await owner.locator("li", { has: owner.locator("summary", { hasText: "Test project" }) }).getByRole("button", { name: "Delete" }).tap();
  await expect(owner.locator("summary", { hasText: "Test project" })).toHaveCount(0);
  expect((await page.goto("/work/test-project"))!.status()).toBe(404);
  await page.goto("/work");
  await expect(page.locator(".work-item")).toHaveCount(4);
});

test("a day off closes that day for visitors, and no hours at all closes the calendar", async ({ browser }) => {
  const page = await visitor(browser);
  await page.goto("/book");
  const count = await page.locator("input[name=day]").count();
  const day = await page.locator("input[name=day]").nth(2).getAttribute("value");
  await owner.goto("/admin/calendar");
  await owner.getByLabel("Date").fill(day!);
  await owner.getByRole("button", { name: "Take this day off" }).tap();
  await expect(owner.getByRole("button", { name: "Open this day again" })).toBeVisible();
  await page.reload();
  await expect(page.locator("input[name=day]")).toHaveCount(count - 1);
  await expect(page.locator(`input[value="${day}"]`)).toHaveCount(0);

  for (const time of await owner.locator("input[type=time]").all()) await time.fill("");
  await owner.getByRole("button", { name: "Save hours" }).tap();
  await expect(owner.getByText("Online booking is off.", { exact: false }).last()).toBeVisible();
  await page.reload();
  await expect(page.locator("input[name=day]")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Ask for a call by email" })).toBeVisible();
});

test("signing out closes the admin, and signing in again needs the second lock", async () => {
  await owner.goto("/admin");
  await owner.getByRole("button", { name: "Sign out" }).tap();
  await expect(owner).toHaveURL(/sign-in$/);
  await owner.goto("/admin/enquiries");
  await expect(owner).toHaveURL(/sign-in$/);
  await owner.getByLabel("Email").fill(ownerLogin.email);
  await owner.getByLabel("Password").fill(ownerLogin.password);
  await owner.getByRole("button", { name: "Continue" }).tap();
  await expect(owner.getByLabel(/6-digit code/)).toBeVisible();
  await owner.goto("/admin/enquiries");
  await expect(owner).toHaveURL(/sign-in$/);
  await owner.getByLabel("Email").fill(ownerLogin.email);
  await owner.getByLabel("Password").fill(ownerLogin.password);
  await owner.getByRole("button", { name: "Continue" }).tap();
  await owner.getByRole("button", { name: /Use a backup code/ }).tap();
  await owner.getByLabel("One of your backup codes").fill(backup);
  await owner.getByRole("button", { name: "Sign in" }).tap();
  await expect(owner).toHaveURL(/\/admin$/);
});

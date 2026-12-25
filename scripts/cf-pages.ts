/**
 * Runs at the end of `npm run cf:build`. Gathers everything the Cloudflare
 * version hands out into .cloudflare/site: the pictures, the scripts, and each
 * finished page with its data. For each page it also writes down the scripts
 * that page may run. cloudflare/worker.ts does the handing out.
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { access, cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const from = ".next/server/app";
const site = ".cloudflare/site";
const pages = join(site, "cdn-cgi/pages"); // Only the Worker can read inside cdn-cgi.
const PORT = 3199;
/** Written by a route, so they are asked for once and kept. */
const texts = ["robots.txt", "sitemap.xml", "llms.txt"];

const sha = (text: string) => `'sha256-${createHash("sha256").update(text).digest("base64")}'`;
const inline = (html: string, tag: string) =>
  [...html.matchAll(new RegExp(`<${tag}((?:\\s[^>]*)?)>([\\s\\S]*?)</${tag}>`, "g"))].filter(([, attributes = "", text]) => text && !/type="application\/(ld\+)?json"/.test(attributes)).map(([, , text = ""]) => sha(text));
const exists = (file: string) => access(file).then(() => true, () => false);
async function keep(file: string, target: string) {
  await mkdir(dirname(target), { recursive: true });
  await cp(file, target);
}

await rm(".cloudflare", { recursive: true, force: true });
await cp("public", site, { recursive: true });
await cp(".next/static", join(site, "_next/static"), { recursive: true });

const policies: Record<string, string> = {};
for (const file of await readdir(from, { recursive: true })) {
  // Admin pages need the server, and the error page is only for it.
  if (/^(admin|_global-error)([./]|$)/.test(file)) continue;
  if (file.endsWith(".rsc")) await keep(join(from, file), join(pages, file));
  // Icons that Next.js drew or copied while building.
  if (file.endsWith(".body") && !(await exists(join(site, file.slice(0, -5))))) await keep(join(from, file), join(site, file.slice(0, -5)));
  if (!file.endsWith(".html")) continue;
  await keep(join(from, file), join(pages, file));
  const html = await readFile(join(from, file), "utf8");
  const list = (tag: string) => ["'self'", ...new Set(inline(html, tag))].join(" ");
  policies[file === "index.html" ? "/" : `/${file.slice(0, -5)}`] =
    `default-src 'self'; script-src ${list("script")}; style-src ${list("style")}; style-src-attr 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`;
}
await writeFile(".cloudflare/policies.json", JSON.stringify(policies));

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { stdio: "ignore" });
try {
  for (const name of texts) {
    let answer: Response | undefined;
    for (let tries = 0; tries < 60 && !answer; tries++) {
      answer = await fetch(`http://localhost:${PORT}/${name}`).catch(() => undefined);
      if (!answer) await new Promise((next) => setTimeout(next, 500));
    }
    if (!answer?.ok) throw new Error(`${name} could not be made: ${answer?.status ?? "no answer"}`);
    await writeFile(join(site, name), await answer.text());
  }
} finally {
  server.kill();
}
console.log(`${Object.keys(policies).length} pages ready; the longest policy has ${Math.max(...Object.values(policies).map(({ length }) => length))} characters`);

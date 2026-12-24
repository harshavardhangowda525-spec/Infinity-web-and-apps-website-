/**
 * Runs at the end of `npm run cf:build`. Puts the finished pages beside the
 * pictures and writes down, for each, the scripts it may run. With that list
 * cloudflare/worker.ts can hand a page out without starting the site.
 */
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const from = ".next/server/app";
const to = ".open-next/assets/cdn-cgi/pages"; // Only the Worker can read inside cdn-cgi.
const sha = (text: string) => `'sha256-${createHash("sha256").update(text).digest("base64")}'`;
const inline = (html: string, tag: string) =>
  [...html.matchAll(new RegExp(`<${tag}((?:\\s[^>]*)?)>([\\s\\S]*?)</${tag}>`, "g"))].filter(([, attributes = "", text]) => text && !/type="application\/(ld\+)?json"/.test(attributes)).map(([, , text = ""]) => sha(text));

const pages: Record<string, { file: string; policy: string }> = {};
for (const file of (await readdir(from, { recursive: true })).filter((name) => name.endsWith(".html"))) {
  const path = file === "index.html" ? "/" : `/${file.slice(0, -5)}`;
  if (path.startsWith("/_") || path.startsWith("/admin")) continue;
  const html = await readFile(join(from, file), "utf8");
  await mkdir(dirname(join(to, file)), { recursive: true });
  await writeFile(join(to, file), html);
  const list = (tag: string) => ["'self'", ...new Set(inline(html, tag))].join(" ");
  const policy = `default-src 'self'; script-src ${list("script")}; style-src ${list("style")}; style-src-attr 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`;
  pages[path] = { file: `/cdn-cgi/pages/${file.slice(0, -5)}`, policy };
}
await writeFile(".open-next/pages.json", JSON.stringify(pages));
console.log(`${Object.keys(pages).length} pages ready; the longest policy has ${Math.max(0, ...Object.values(pages).map(({ policy }) => policy.length))} characters`);

/**
 * What Cloudflare runs. Finished pages are handed out as they are, which costs
 * almost no computing. Everything else goes to the site, built by OpenNext.
 * Not part of the type check: both imports are written by `npm run cf:build`.
 */
import pages from "../.open-next/pages.json";

type Env = { ASSETS: { fetch(address: string, init?: RequestInit): Promise<Response> } };
type Context = unknown;

const finished = pages as Record<string, { file: string; policy: string }>;
const headers = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "public, max-age=0, must-revalidate",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), gyroscope=(), accelerometer=()",
  "referrer-policy": "strict-origin-when-cross-origin",
  "strict-transport-security": "max-age=63072000; includeSubDomains; preload",
  // The same address also answers the site's own requests for page data.
  vary: "rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch",
  "x-content-type-options": "nosniff",
};

const worker = {
  async fetch(request: Request, env: Env, context: Context): Promise<Response> {
    const url = new URL(request.url);
    // One address only, so that links and search engines never see two copies.
    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.slice(4);
      url.protocol = "https:";
      return Response.redirect(url.href, 301);
    }
    const { pathname } = url;
    const page = Object.hasOwn(finished, pathname) ? finished[pathname] : undefined;
    if (page && (request.method === "GET" || request.method === "HEAD") && !request.headers.has("rsc")) {
      const known = request.headers.get("if-none-match");
      const file = await env.ASSETS.fetch(`http://assets.local${page.file}`, { headers: known ? { "if-none-match": known } : {} });
      if (file.ok || file.status === 304) {
        const answer = new Headers({ ...headers, "content-security-policy": page.policy });
        const etag = file.headers.get("etag");
        if (etag) answer.set("etag", etag);
        return new Response(request.method === "HEAD" ? null : file.body, { status: file.status, headers: answer });
      }
    }

    const incoming = new Request(request);
    // The sender can write anything in this header; Cloudflare's own cannot be forged.
    incoming.headers.set("x-forwarded-for", request.headers.get("cf-connecting-ip") ?? "");
    const { default: site } = await import("../.open-next/worker.js");
    return site.fetch(incoming, env, context);
  },
};
export default worker;

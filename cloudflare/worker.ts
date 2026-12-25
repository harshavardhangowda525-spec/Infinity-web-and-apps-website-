/**
 * What Cloudflare runs. Every page, the data the pages ask for while someone
 * moves around, and the "not found" page are finished files, written by
 * scripts/cf-pages.ts. Handing one out costs almost no computing, which the
 * free plan measures strictly. The admin, the calendar and stored enquiries
 * need a database and a server, so they are not part of this version.
 */
import policies from "../.cloudflare/policies.json";

type Env = { ASSETS: { fetch(address: string, init?: RequestInit): Promise<Response> } };

const policyOf = policies as Record<string, string>;
const missing = "/_not-found";
const headers = {
  "cache-control": "public, max-age=0, must-revalidate",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), gyroscope=(), accelerometer=()",
  "referrer-policy": "strict-origin-when-cross-origin",
  "strict-transport-security": "max-age=63072000; includeSubDomains; preload",
  // The same address answers visitors with a page and the site's own requests with page data.
  vary: "rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch",
  "x-content-type-options": "nosniff",
};

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    // One address only, so that links and search engines never see two copies.
    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.slice(4);
      url.protocol = "https:";
      return Response.redirect(url.href, 301);
    }
    const head = request.method === "HEAD";
    if (request.method !== "GET" && !head) return new Response("Method not allowed", { status: 405, headers: { ...headers, allow: "GET, HEAD" } });
    if (url.pathname.length > 1 && url.pathname.endsWith("/")) return new Response(null, { status: 308, headers: { location: url.pathname.replace(/^\/+|\/+$/g, "/").slice(0, -1) + url.search } });

    const found = url.pathname !== missing && Object.hasOwn(policyOf, url.pathname);
    const path = found ? url.pathname : missing;
    const name = path === "/" ? "/index" : path;
    const data = request.headers.has("rsc");
    const segment = data ? request.headers.get("next-router-segment-prefetch") : null;
    if (segment !== null && !/^(\/[\w!-]+)+$/.test(segment)) return new Response(null, { status: 404, headers });

    const known = request.headers.get("if-none-match");
    // Files inside cdn-cgi can be read here, but not from outside.
    const file = segment !== null ? `${name}.segments${segment}.segment.rsc` : data ? `${name}.rsc` : name;
    const answer = await env.ASSETS.fetch(`http://assets.local/cdn-cgi/pages${file}`, { headers: known && found ? { "if-none-match": known } : {} });
    if (!answer.ok && answer.status !== 304) return new Response(null, { status: 404, headers });

    const out = new Headers(headers);
    const etag = answer.headers.get("etag");
    if (etag) out.set("etag", etag);
    if (!found) out.set("cache-control", "no-store");
    if (data) {
      out.set("content-type", "text/x-component");
      out.set("x-nextjs-prerender", "1");
      out.set("x-nextjs-stale-time", "300");
      if (segment !== null) out.set("x-nextjs-postponed", "2");
    } else {
      out.set("content-type", "text/html; charset=utf-8");
      out.set("content-security-policy", policyOf[path]!);
    }
    return new Response(head ? null : answer.body, { status: found ? answer.status : 404, headers: out });
  },
};
export default worker;

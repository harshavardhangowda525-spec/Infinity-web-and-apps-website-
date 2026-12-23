import type { Arrival, Utm } from "./source";

const KEY = "arrival";

/**
 * Notes how this visit began, in this tab only, until the tab is closed. It is
 * sent along with a form and nowhere else.
 */
export function rememberArrival() {
  try {
    const query = new URLSearchParams(location.search);
    const labelled = query.has("ref") || query.has("utm_source") || query.has("utm_medium");
    if (sessionStorage.getItem(KEY) && !labelled) return;
    const utm: Utm = {};
    for (const key of ["source", "medium", "campaign", "term", "content"] as const) {
      const value = query.get(`utm_${key}`);
      if (value) utm[key] = value.slice(0, 80);
    }
    const outside = document.referrer && new URL(document.referrer).host !== location.host ? document.referrer : "";
    const arrival: Arrival = {
      ref: query.get("ref")?.slice(0, 80) || undefined,
      utm: Object.keys(utm).length ? utm : undefined,
      landingPath: location.pathname.slice(0, 200),
      // The site is enough; the rest of the address could be private.
      referrer: outside ? new URL(outside).origin : undefined,
    };
    sessionStorage.setItem(KEY, JSON.stringify(arrival));
  } catch {
    // Storage can be switched off. The form works without it.
  }
}

export function arrivalNow(): Arrival {
  rememberArrival();
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Arrival;
  } catch {
    return {};
  }
}

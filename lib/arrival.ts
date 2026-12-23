import type { Arrival, Utm } from "./source";

const KEY = "arrival";

/**
 * Notes how this visit began, in this tab only, until the tab is closed. It is
 * sent along with a form and nowhere else. Runs before anything else on the
 * page, so a visitor who clicks on at once is still counted. Of the site they
 * came from only its name is kept; the rest of that address could be private.
 */
export const arrivalScript = `(function(l){try{var s=sessionStorage;if(s.getItem("${KEY}")&&!/[?&](ref|utm_source|utm_medium)=/.test(l.search))return;
var r=document.referrer&&new URL(document.referrer);
s.setItem("${KEY}",JSON.stringify({path:l.pathname,query:l.search,from:r&&r.host!==l.host?r.origin:""}))}catch(e){}})(location)`;

export function readArrival(saved: string | null): Arrival {
  const { path, query, from } = JSON.parse(saved ?? "{}") as { path?: string; query?: string; from?: string };
  const labels = new URLSearchParams(query);
  const utm: Utm = {};
  for (const key of ["source", "medium", "campaign", "term", "content"] as const) {
    const value = labels.get(`utm_${key}`);
    if (value) utm[key] = value.slice(0, 80);
  }
  return {
    ref: labels.get("ref")?.slice(0, 80) || undefined,
    utm: Object.keys(utm).length ? utm : undefined,
    landingPath: path?.slice(0, 200),
    referrer: from || undefined,
  };
}

export function arrivalNow(): Arrival {
  try {
    return readArrival(sessionStorage.getItem(KEY));
  } catch {
    // Storage can be switched off. The form works without it.
    return {};
  }
}

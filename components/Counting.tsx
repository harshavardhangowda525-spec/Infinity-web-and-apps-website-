"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/react";

/** Page visits without cookies. The address of a booking is its key, and labels on a link can name someone: neither is sent. */
function plain(event: BeforeSendEvent) {
  const { origin, pathname } = new URL(event.url);
  return pathname.startsWith("/book/manage") ? null : { ...event, url: origin + pathname };
}

export function Counting() {
  return <Analytics beforeSend={plain} />;
}

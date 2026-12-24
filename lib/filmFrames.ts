/** Every 8th frame is fetched first and stays unpacked, so there is always something close to show. */
export const isKey = (i: number) => i % 8 === 0;

/** The frame to fetch next: the key frames in order, then whatever is missing closest to where the visitor is, up to `until`. */
export function nextToLoad(count: number, at: number, taken: (i: number) => boolean, until = count): number | undefined {
  for (let i = 0; i < count; i += 8) if (!taken(i)) return i;
  const nearest = nearestFrame(at, count, (i) => i < until && !taken(i));
  return nearest < 0 ? undefined : nearest;
}

/** The loaded frame closest to the one wanted, or -1 when none is ready. */
export function nearestFrame(wanted: number, count: number, ready: (i: number) => boolean): number {
  for (let d = 0; d < count; d++) {
    if (wanted - d >= 0 && ready(wanted - d)) return wanted - d;
    if (wanted + d < count && ready(wanted + d)) return wanted + d;
  }
  return -1;
}

/** Like object-fit: cover, sliding the crop towards the focal point. */
export function coverRect(w: number, h: number, fw: number, fh: number, focal: readonly [number, number]) {
  const scale = Math.max(w / fw, h / fh);
  const dw = fw * scale;
  const dh = fh * scale;
  const place = (box: number, drawn: number, f: number) => Math.min(0, Math.max(box - drawn, box / 2 - drawn * f));
  return { x: place(w, dw, focal[0]), y: place(h, dh, focal[1]), w: dw, h: dh };
}

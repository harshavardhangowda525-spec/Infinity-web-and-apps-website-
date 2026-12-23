/** Loading order: the first frame, then every 8th, then every 4th, then the rest. */
export function loadOrder(count: number): number[] {
  const order = [0];
  const seen = new Set(order);
  for (const step of [8, 4, 1]) {
    for (let i = 0; i < count; i += step) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
  }
  return order;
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

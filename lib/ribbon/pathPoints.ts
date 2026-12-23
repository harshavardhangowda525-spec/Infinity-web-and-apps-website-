export type Box = { left: number; right: number; top: number; bottom: number };

/**
 * The long S of "How it works", in page pixels from the section's top left.
 * It swings into the empty half beside each step on a wide screen; on a phone
 * it leaves by the edge and crosses only in the gaps between steps.
 */
export function pathThrough(steps: Box[], width: number, height: number): [number, number][] {
  const narrow = width < 768;
  const points: [number, number][] = [];
  if (!narrow) {
    points.push([width + 260, 0.2 * steps[0]!.top]);
    // Two points at each turn, so the bend is wider than the ribbon and never creases.
    // It only passes the first and the last on its way in and out.
    steps.forEach((step, i) => {
      const x = width * (i % 2 ? 0.24 : 0.76);
      const y = (step.top + step.bottom) / 2;
      const passing = i === 0 || i === steps.length - 1;
      if (passing) points.push([x, y]);
      else points.push([x, y - 78], [x, y + 78]);
    });
    points.push([-260, Math.min(height - 60, steps.at(-1)!.bottom + 150)]);
    return points;
  }
  steps.forEach((step, i) => {
    const x = i % 2 ? -70 : width + 70;
    // Well clear of the page at the end, so that not even its shadow shows.
    if (i === steps.length - 1) points.push([x, step.top - 26], [x - 220, step.top + 60]);
    else points.push([x, step.top - 26], [x, step.bottom - 6]);
  });
  return points;
}

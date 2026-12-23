import type { Box } from "./ribbon/pathPoints";

/** Where the steps sit within their section, in pixels. Measured by layout, so transforms do not disturb it. */
export function stepsLayout(): { boxes: Box[]; width: number; height: number } {
  const section = document.getElementById("steps");
  if (!section) return { boxes: [], width: 0, height: 0 };
  const boxes = [...section.querySelectorAll<HTMLElement>("[data-step]")].map((el) => {
    let left = 0;
    let top = 0;
    for (let node: HTMLElement | null = el; node && node !== section; node = node.offsetParent as HTMLElement | null) {
      left += node.offsetLeft;
      top += node.offsetTop;
    }
    return { left, top, right: left + el.offsetWidth, bottom: top + el.offsetHeight };
  });
  return { boxes, width: section.offsetWidth, height: section.offsetHeight };
}

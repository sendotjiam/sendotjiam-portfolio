// Scroll-driven pinned stages: one shared requestAnimationFrame loop, no smoothing library.
// Sections read their own progress and write styles directly, so scrolling never re-renders React.

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
/** Where v sits between a and b, clamped to 0..1. */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const smoothstep = (t: number) => t * t * (3 - 2 * t);

const subscribers = new Set<() => void>();
let raf = 0;

const loop = () => {
  subscribers.forEach((fn) => fn());
  raf = requestAnimationFrame(loop);
};

function subscribe(frame: () => void): () => void {
  subscribers.add(frame);
  if (subscribers.size === 1) raf = requestAnimationFrame(loop);
  return () => {
    subscribers.delete(frame);
    if (subscribers.size === 0) cancelAnimationFrame(raf);
  };
}

export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * Calls render(p, enter) for a tall section whose child is position: sticky, only while it is
 * on screen and only when something moved. p is 0 when the section top meets the viewport top
 * and 1 when the pinned child is about to unpin. enter runs 0..1 while the section scrolls up
 * into view, before it pins. Returns an unsubscribe function.
 */
export function drive(section: HTMLElement, render: (p: number, enter: number) => void): () => void {
  let last = -1;
  const frame = () => {
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.bottom < 0 || rect.top > vh) return;
    const p = clamp(-rect.top / Math.max(1, rect.height - vh));
    const enter = clamp(1 - rect.top / vh);
    if (Math.abs(p + enter - last) < 0.00005) return;
    last = p + enter;
    render(p, enter);
  };
  return subscribe(frame);
}

/**
 * Calls render(t) for an ordinary (unpinned) element while it is on screen. t is 0 when the
 * element's top reaches the anchor line (a fraction of the viewport height) and 1 when its
 * bottom does. Returns an unsubscribe function.
 */
export function track(el: HTMLElement, render: (t: number) => void, anchor = 0.7): () => void {
  let last = -1;
  const frame = () => {
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.bottom < 0 || rect.top > vh) return;
    const t = clamp((vh * anchor - rect.top) / Math.max(1, rect.height));
    if (Math.abs(t - last) < 0.00005) return;
    last = t;
    render(t);
  };
  return subscribe(frame);
}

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

/**
 * Calls render(p) for a tall section whose child is position: sticky, only while it is on
 * screen and only when progress moved. p is 0 when the section top meets the viewport top
 * and 1 when the pinned child is about to unpin. Returns an unsubscribe function.
 */
export function drive(section: HTMLElement, render: (p: number) => void): () => void {
  let last = -1;
  const frame = () => {
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.bottom < 0 || rect.top > vh) return;
    const p = clamp(-rect.top / Math.max(1, rect.height - vh));
    if (Math.abs(p - last) < 0.00005) return;
    last = p;
    render(p);
  };
  subscribers.add(frame);
  if (subscribers.size === 1) raf = requestAnimationFrame(loop);
  return () => {
    subscribers.delete(frame);
    if (subscribers.size === 0) cancelAnimationFrame(raf);
  };
}

'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { projects } from '@/data/projects';
import { experiences } from '@/data/experiences';
import { clamp, drive, easeOutCubic, range, smoothstep } from '@/utils/scrollStage';

// Shipped company apps that have an App Store screenshot, paired with the role that built them.
const WORK = projects
  .filter((p) => p.track === 'company' && p.screenshot)
  .map((p) => ({ ...p, role: experiences.find((e) => e.company === p.companyName) }));

// Scroll progress windows. The screenshot strip holds on each app, then travels to the next.
// 0.00–0.22  hold on app 1
// 0.22–0.38  travel to app 2
// 0.38–0.62  hold on app 2
// 0.62–0.78  travel to app 3
// 0.78–1.00  hold on app 3
// Before the stage pins, the panel scales up from PANEL_REST as the section scrolls into view.
// Each progress bar fills across its own third of the scroll, and each screenshot drifts a
// little inside its frame as it passes. Reduced motion keeps the strip and bars, drops the rest.
const TRAVELS: [number, number][] = [
  [0.22, 0.38],
  [0.62, 0.78],
];
// Progress at the middle of each hold, used to scroll a keyboard-focused app into place.
const HOLD_CENTERS = [0.11, 0.5, 0.89];
const PANEL_REST = 0.94;
// Screenshots sit slightly oversized so the drift never shows an edge.
const SHOT_SCALE = 1.08;
const SHOT_DRIFT = 4; // percent of the frame height per app of travel

/** Strip position in app units: 0 on the first app, 1 on the second, 2 on the third. */
const stripPosition = (p: number) =>
  TRAVELS.reduce((pos, [a, b]) => pos + smoothstep(range(p, a, b)), 0);

const NOSCRIPT_CSS = `
[data-work-stage]{height:auto!important}
[data-work-pin]{position:static!important;height:auto!important}
[data-work-copies]{height:auto!important}
[data-work-copy]{position:static!important;opacity:1!important;transform:none!important;pointer-events:auto!important;margin-bottom:3rem}
[data-work-panel],[data-work-rail]{display:none!important}
`;

export default function WorkStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const shotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const copyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let current = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return drive(section, (p, enter) => {
      const pos = stripPosition(p);
      if (!reduced) {
        if (panelRef.current) {
          const scale = PANEL_REST + (1 - PANEL_REST) * easeOutCubic(enter);
          panelRef.current.style.transform = `scale(${scale})`;
        }
        shotRefs.current.forEach((el, i) => {
          if (el) el.style.transform = `translate3d(0, ${clamp(pos - i, -1, 1) * SHOT_DRIFT}%, 0) scale(${SHOT_SCALE})`;
        });
      }
      if (stripRef.current) {
        stripRef.current.style.transform = `translate3d(0, ${(-pos * 100) / WORK.length}%, 0)`;
      }
      copyRefs.current.forEach((el, i) => {
        if (!el) return;
        el.style.opacity = String(1 - clamp(Math.abs(pos - i) * 2));
        el.style.transform = `translate3d(0, ${(i - pos) * 24}px, 0)`;
      });
      barRefs.current.forEach((el, i) => {
        if (el) el.style.transform = `scaleX(${range(p, i / WORK.length, (i + 1) / WORK.length)})`;
      });
      const index = Math.round(pos);
      if (index !== current) {
        current = index;
        setActive(index);
      }
    });
  }, []);

  // Tabbing into an app that is not on stage scrolls the page to that app's hold.
  const bringToStage = (index: number) => {
    const section = sectionRef.current;
    if (!section || index === active) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const travel = section.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + HOLD_CENTERS[index] * travel });
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      data-work-stage
      aria-labelledby="work-heading"
      className="relative w-full"
      style={{ height: `${WORK.length * 120}svh` }}
    >
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: NOSCRIPT_CSS }} />
      </noscript>
      <h2 id="work-heading" className="sr-only">
        Shipped work
      </h2>

      <div
        data-work-pin
        className="sticky top-0 h-[100svh] pt-16 pb-6 lg:pb-10 flex flex-col-reverse lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center gap-5 lg:gap-16"
      >
        {/* Copy: one block per app, stacked in the same place */}
        <div className="min-w-0 flex-1 lg:flex-none flex flex-col">
          <div data-work-copies className="relative flex-1 lg:flex-none lg:h-[24rem]">
            {WORK.map((app, i) => (
              <div
                key={app.id}
                ref={(el) => {
                  copyRefs.current[i] = el;
                }}
                data-work-copy
                onFocus={() => bringToStage(i)}
                className={`absolute inset-0 flex flex-col lg:justify-center ${
                  i === active ? '' : 'pointer-events-none'
                }`}
                style={{ opacity: i === 0 ? 1 : 0 }}
              >
                <div className="flex items-center gap-3">
                  {app.logo && (
                    <Image
                      src={app.logo}
                      alt=""
                      width={40}
                      height={40}
                      className="w-10 h-10 rounded-[10px] object-cover border border-[var(--separator)]"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-apple-label">{app.companyName}</p>
                    {app.role && (
                      <p className="text-[13px] text-apple-secondary">
                        {app.role.jobTitle}, {app.role.date}
                      </p>
                    )}
                  </div>
                </div>

                <h3 className="mt-4 lg:mt-6 min-w-0 [overflow-wrap:break-word] text-[clamp(1.75rem,4.4vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.03em] text-apple-label">
                  {app.title}
                </h3>

                <p className="mt-3 lg:mt-5 max-w-[52ch] text-[15px] lg:text-[17px] leading-relaxed text-apple-secondary line-clamp-3 lg:line-clamp-none">
                  {app.desc}
                </p>

                {app.link && (
                  <a
                    href={app.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 lg:mt-4 self-start inline-flex min-h-[44px] items-center rounded-full text-[15px] font-semibold text-apple-tint hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apple-tint"
                  >
                    View on the App Store
                  </a>
                )}
              </div>
            ))}
          </div>

          <div data-work-rail aria-hidden="true" className="mt-3 lg:mt-8 flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              {WORK.map((app, i) => (
                <span
                  key={app.id}
                  className="block h-[3px] w-8 overflow-hidden rounded-full bg-[var(--separator-opaque)]"
                >
                  <span
                    ref={(el) => {
                      barRefs.current[i] = el;
                    }}
                    className="block h-full w-full origin-left rounded-full bg-apple-label will-change-transform"
                    style={{ transform: 'scaleX(0)' }}
                  />
                </span>
              ))}
            </div>
            <span className="text-[13px] tabular-nums text-apple-secondary">
              {active + 1} of {WORK.length}
            </span>
          </div>
        </div>

        {/* Screenshot panel: a vertical strip the scroll moves through */}
        <figure data-work-panel className="shrink-0 flex flex-col items-center lg:items-end gap-2">
          <div
            ref={panelRef}
            className="relative h-[44svh] lg:h-[min(72svh,640px)] aspect-[9/16] overflow-hidden rounded-[28px] border border-[var(--separator)] bg-apple-grouped shadow-apple-lg will-change-transform"
          >
            <div
              ref={stripRef}
              className="absolute inset-x-0 top-0 flex flex-col will-change-transform"
              style={{ height: `${WORK.length * 100}%` }}
            >
              {WORK.map((app, i) => (
                <div key={app.id} className="relative min-h-0 flex-1 overflow-hidden">
                  <div
                    ref={(el) => {
                      shotRefs.current[i] = el;
                    }}
                    className="absolute inset-0 will-change-transform"
                  >
                    <Image
                      src={app.screenshot as string}
                      alt={`${app.title}: App Store screenshot`}
                      fill
                      sizes="(min-width: 1024px) 360px, 250px"
                      className="object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <figcaption className="hidden lg:block text-[12px] text-apple-tertiary">
            Screenshots from each app&apos;s App Store listing
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { experiences, ExperienceItem } from '@/data/experiences';
import { track } from '@/utils/scrollStage';

// Vertical centre of a row's company logo, where the career line's node sits (py-7 + half of 40px).
const NODE_Y = 48;

// Helper to format bold markdown syntax (**text**) with clean Cobalt Blue highlight spans
function renderHighlightedText(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong
          key={i}
          className="font-semibold text-apple-label"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function ExperienceRow({ exp, isCurrent }: { exp: ExperienceItem; isCurrent: boolean }) {
  const [lead, ...more] = exp.desc;

  return (
    <li data-reveal data-career-row className="relative grid grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)] gap-3 lg:gap-10 py-7 border-t border-[var(--separator)]">
      {/* Node on the career line; fills when the line reaches it */}
      <span
        data-career-node
        aria-hidden="true"
        className="hidden lg:block absolute left-[220px] top-[48px] h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--separator-opaque)] bg-apple-bg transition-colors duration-200 data-[reached=true]:border-apple-label data-[reached=true]:bg-apple-label"
      />
      <p className="text-[13px] font-medium text-apple-secondary tabular-nums lg:pt-2.5">
        {exp.date}
      </p>

      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <Image
            src={exp.logo}
            alt=""
            width={40}
            height={40}
            className="w-10 h-10 rounded-[10px] object-cover border border-[var(--separator)] shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-[17px] font-bold text-apple-label leading-snug">{exp.company}</h4>
              {isCurrent && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-black/[0.04] dark:bg-white/[0.08] text-apple-secondary border border-[var(--separator)]">
                  Current
                </span>
              )}
            </div>
            <p className="text-[14px] text-apple-secondary leading-snug">{exp.jobTitle}</p>
          </div>
        </div>

        <p className="mt-4 max-w-[68ch] text-[15px] leading-relaxed text-apple-secondary">
          {renderHighlightedText(lead)}
        </p>

        {more.length > 0 && (
          <details className="group mt-2">
            <summary className="inline-flex min-h-[44px] items-center text-[13px] font-medium text-[var(--tint)] hover:underline cursor-pointer list-none select-none rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apple-tint [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">
                Show {more.length} more {more.length === 1 ? 'highlight' : 'highlights'}
              </span>
              <span className="hidden group-open:inline">Show fewer highlights</span>
            </summary>
            <ul className="flex flex-col gap-2.5 pb-2 max-w-[68ch]">
              {more.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-apple-secondary">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--label-tertiary)] shrink-0 mt-[9px]" aria-hidden="true" />
                  <span>{renderHighlightedText(item)}</span>
                </li>
              ))}
            </ul>
          </details>
        )}

        <p className="mt-2 max-w-[68ch] text-[13px] leading-relaxed text-apple-tertiary">
          {exp.tech.join(', ')}
        </p>

        {exp.appStoreLink && (
          <a
            href={exp.appStoreLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View the ${exp.company} app on the App Store`}
            className="mt-1 inline-flex min-h-[44px] items-center rounded text-[13px] font-semibold text-apple-tint hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apple-tint"
          >
            View on the App Store
          </a>
        )}
      </div>
    </li>
  );
}

export default function Experience() {
  const listRef = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const riderRef = useRef<HTMLSpanElement>(null);

  // The career line draws down the list as it scrolls through the viewport.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    return track(list, (t) => {
      const tip = t * list.offsetHeight;
      if (fillRef.current) fillRef.current.style.transform = `scaleY(${t})`;
      if (riderRef.current) riderRef.current.style.transform = `translate3d(-50%, ${tip}px, 0)`;
      list.querySelectorAll<HTMLElement>('[data-career-row]').forEach((row) => {
        const reached = String(tip >= row.offsetTop + NODE_Y);
        const node = row.querySelector<HTMLElement>('[data-career-node]');
        if (node && node.dataset.reached !== reached) node.dataset.reached = reached;
      });
    });
  }, []);

  return (
    <section
      id="experience"
      className="w-full py-9 lg:py-[60px] flex flex-col scroll-mt-16"
    >
      {/* Section Header */}
      <div data-reveal className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-10 lg:mb-14">
        <div>
          <h2 className="text-[13px] font-semibold text-apple-secondary">
            Career
          </h2>
          <h3 className="text-[clamp(2rem,4.4vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.03em] text-apple-label mt-2 text-balance min-w-0 [overflow-wrap:break-word]">
            Experience
          </h3>
        </div>
        <span className="text-[13px] font-medium text-apple-secondary">
          2021 to Present (3+ Years)
        </span>
      </div>

      {/* One row per role, newest first */}
      <ol ref={listRef} className="relative w-full border-b border-[var(--separator)]">
        {/* Career line: a track, the drawn part, and a rider at its tip (desktop only) */}
        <li aria-hidden="true" className="hidden lg:block absolute left-[220px] top-0 bottom-0 w-[2px] -translate-x-1/2 bg-[var(--separator-opaque)]">
          <span
            ref={fillRef}
            className="block h-full w-full origin-top bg-apple-label will-change-transform"
            style={{ transform: 'scaleY(0)' }}
          />
        </li>
        <li aria-hidden="true" className="hidden lg:block absolute left-[220px] top-0 z-10 h-0 w-0">
          <span
            ref={riderRef}
            className="block h-[9px] w-[9px] -mt-[4.5px] rounded-full bg-apple-tint will-change-transform"
            style={{ transform: 'translate3d(-50%, 0, 0)' }}
          />
        </li>
        {experiences.map((exp, index) => (
          <ExperienceRow key={`${exp.company}-${exp.date}`} exp={exp} isCurrent={index === 0} />
        ))}
      </ol>
    </section>
  );
}

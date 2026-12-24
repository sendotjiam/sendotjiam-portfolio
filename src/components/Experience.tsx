'use client';

import React from 'react';
import Image from 'next/image';
import { experiences, ExperienceItem } from '@/data/experiences';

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
    <li data-reveal className="grid grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)] gap-3 lg:gap-10 py-7 border-t border-[var(--separator)]">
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
      <ol className="w-full border-b border-[var(--separator)]">
        {experiences.map((exp, index) => (
          <ExperienceRow key={`${exp.company}-${exp.date}`} exp={exp} isCurrent={index === 0} />
        ))}
      </ol>
    </section>
  );
}

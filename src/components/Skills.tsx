import { skillDomains } from '@/data/skills';

export default function Skills() {
  return (
    <section
      id="skills"
      className="w-full py-9 lg:py-[60px] flex flex-col scroll-mt-16"
    >
      {/* Section Header */}
      <div data-reveal className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-10 lg:mb-14">
        <div>
          <h2 className="text-[13px] font-semibold text-apple-secondary">
            Capabilities
          </h2>
          <h3 className="text-[clamp(2rem,4.4vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.03em] text-apple-label mt-2 text-balance min-w-0 [overflow-wrap:break-word]">
            Systems Architecture &amp; Engineering
          </h3>
        </div>
        <span className="text-[13px] font-medium text-apple-secondary">
          iOS Systems &amp; Applied AI
        </span>
      </div>

      {/* One row per capability domain */}
      <ul className="w-full border-b border-[var(--separator)]">
        {skillDomains.map((domain) => (
          <li
            key={domain.id}
            data-reveal
            className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-2 lg:gap-10 py-7 border-t border-[var(--separator)]"
          >
            <h4 className="min-w-0 text-[19px] font-bold leading-snug tracking-tight text-apple-label">
              {domain.title}
            </h4>
            <div className="min-w-0">
              <p className="max-w-[60ch] text-[15px] leading-relaxed text-apple-secondary">
                {domain.description}
              </p>
              <p className="mt-2 max-w-[60ch] text-[13px] leading-relaxed text-apple-secondary">
                <span className="font-semibold text-apple-label">Focus:</span> {domain.productionFocus}
              </p>
              <p className="mt-2 max-w-[60ch] text-[13px] leading-relaxed text-apple-tertiary">
                {domain.coreCompetencies.join(', ')}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

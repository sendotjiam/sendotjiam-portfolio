import Image from 'next/image';
import { education } from '@/data/education';

export default function Education() {
  return (
    <section id="education" className="w-full py-9 lg:py-[60px] flex flex-col scroll-mt-16">
      {/* Section Header */}
      <div data-reveal className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-10 lg:mb-14">
        <div>
          <h2 className="text-[13px] font-semibold text-apple-secondary">
            Background
          </h2>
          <h3 className="text-[clamp(2rem,4.4vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.03em] text-apple-label mt-2 text-balance min-w-0 [overflow-wrap:break-word]">
            Education &amp; Fellowships
          </h3>
        </div>
        <span className="text-[13px] font-medium text-apple-secondary">
          Academic Honors &amp; Bootcamps
        </span>
      </div>

      {/* One row per record, newest first */}
      <ol className="w-full border-b border-[var(--separator)]">
        {education.map((item) => (
          <li
            key={item.id}
            data-reveal
            className="grid grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)] gap-3 lg:gap-10 py-7 border-t border-[var(--separator)]"
          >
            <p className="text-[13px] font-medium text-apple-secondary tabular-nums lg:pt-2.5">
              {item.date}
            </p>

            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <Image
                  src={item.logo}
                  alt=""
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-[10px] object-cover border border-[var(--separator)] shrink-0"
                />
                <div className="min-w-0">
                  <h4 className="text-[17px] font-bold text-apple-label leading-snug">{item.degree}</h4>
                  <p className="text-[14px] text-apple-secondary leading-snug">
                    {item.institution}
                    {item.gpa && `, GPA ${item.gpa} (Honors)`}
                  </p>
                </div>
              </div>

              <ul className="mt-4 flex flex-col gap-2.5 max-w-[68ch]">
                {item.desc.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-apple-secondary">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--label-tertiary)] shrink-0 mt-[9px]" aria-hidden="true" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-3 max-w-[68ch] text-[13px] leading-relaxed text-apple-tertiary">
                {item.skills.join(', ')}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { projects, ProjectItem } from '@/data/projects';

type ProjectTrack = 'all' | 'company' | 'personal';

export default function Projects() {
  const [activeTrack, setActiveTrack] = useState<ProjectTrack>('personal'); // company apps lead in WorkStage above
  const [viewMode, setViewMode] = useState<'carousel' | 'grid'>('carousel');
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const movedDistanceRef = useRef(0);

  const trackProjects: ProjectItem[] =
    activeTrack === 'all'
      ? projects
      : projects.filter((p) => p.track === activeTrack);
  const filteredProjects = trackProjects.filter((p) => !p.compact);
  const compactProjects = trackProjects.filter((p) => p.compact);

  // Update scroll navigation arrow states and active slide index
  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);

    // Calculate approximate active card index
    const firstChild = el.children[0] as HTMLElement | undefined;
    if (firstChild && filteredProjects.length > 0) {
      const cardWidth = firstChild.offsetWidth + 20; // 20px gap
      const newIndex = Math.min(
        filteredProjects.length - 1,
        Math.max(0, Math.round(scrollLeft / cardWidth))
      );
      setActiveIndex(newIndex);
    }
  }, [filteredProjects.length]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateScrollState();
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);

    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState, viewMode, activeTrack]);

  // Handle track filter change
  const handleTrackChange = (track: ProjectTrack) => {
    setActiveTrack(track);
    setActiveIndex(0);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  // Programmatic scroll step for arrows
  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;

    const firstChild = el.children[0] as HTMLElement | undefined;
    const cardWidth = firstChild ? firstChild.offsetWidth + 20 : 340;
    const scrollAmount = direction === 'left' ? -cardWidth : cardWidth;

    el.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  // Scroll to specific index via pagination dots
  const scrollToIndex = (index: number) => {
    const el = scrollRef.current;
    if (!el) return;

    const firstChild = el.children[0] as HTMLElement | undefined;
    const cardWidth = firstChild ? firstChild.offsetWidth + 20 : 340;
    el.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
  };

  // Mouse drag-to-scroll support for desktop
  const handleMouseDown = (e: React.MouseEvent) => {
    const el = scrollRef.current;
    if (!el) return;

    isDraggingRef.current = true;
    startXRef.current = e.pageX - el.offsetLeft;
    scrollLeftRef.current = el.scrollLeft;
    movedDistanceRef.current = 0;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const el = scrollRef.current;
    if (!el) return;

    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = (x - startXRef.current) * 1.4; // 1.4x drag multiplier
    movedDistanceRef.current = Math.abs(x - startXRef.current);
    el.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  const handleLinkClick = (e: React.MouseEvent) => {
    // Prevent accidental link navigation if user dragged more than 8 pixels
    if (movedDistanceRef.current > 8) {
      e.preventDefault();
    }
  };

  const companyCount = projects.filter((p) => p.track === 'company').length;
  const personalCount = projects.filter((p) => p.track === 'personal').length;

  return (
    <section id="projects" className="w-full py-9 lg:py-[60px] flex flex-col scroll-mt-16">
      {/* Section Header */}
      <div data-reveal className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-10 lg:mb-14">
        <div>
          <h2 className="text-[13px] font-semibold text-apple-secondary">
            Selected Work
          </h2>
          <h3 className="text-[clamp(2rem,4.4vw,3.25rem)] font-bold leading-[1.05] tracking-[-0.03em] text-apple-label mt-2 text-balance min-w-0 [overflow-wrap:break-word]">
            Featured Projects &amp; Products
          </h3>
        </div>
        <span className="text-[13px] font-medium text-apple-secondary">
          Enterprise Systems &amp; Applied AI Tools
        </span>
      </div>

      {/* Track Category Filter Pills (Company Systems vs Indie Studio) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 pb-2 border-b border-[var(--separator)]">
        {/* Track Segmented Control */}
        <div
          role="tablist"
          aria-label="Filter Projects by Track"
          className="inline-flex flex-wrap items-center p-1 rounded-2xl bg-black/[0.04] dark:bg-white/[0.08] border border-[var(--separator)] max-w-full"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTrack === 'all'}
            onClick={() => handleTrackChange('all')}
            className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-[13px] font-semibold transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apple-tint ${
              activeTrack === 'all'
                ? 'bg-white dark:bg-black text-apple-label shadow-apple-sm'
                : 'text-apple-secondary hover:text-apple-label'
            }`}
          >
            <span>All Work</span>
            <span className="text-[11px] font-mono px-1.5 py-0.2 rounded bg-black/5 dark:bg-white/10 text-apple-tertiary">
              {projects.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTrack === 'company'}
            onClick={() => handleTrackChange('company')}
            className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-[13px] font-semibold transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apple-tint ${
              activeTrack === 'company'
                ? 'bg-white dark:bg-black text-apple-label shadow-apple-sm'
                : 'text-apple-secondary hover:text-apple-label'
            }`}
          >
            <svg aria-hidden="true" className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="2" width="16" height="20" rx="2" />
              <path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
            </svg>
            <span>Company Systems</span>
            <span className="text-[11px] font-mono px-1.5 py-0.2 rounded bg-black/5 dark:bg-white/10 text-apple-tertiary">
              {companyCount}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTrack === 'personal'}
            onClick={() => handleTrackChange('personal')}
            className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-[13px] font-semibold transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apple-tint ${
              activeTrack === 'personal'
                ? 'bg-white dark:bg-black text-apple-label shadow-apple-sm'
                : 'text-apple-secondary hover:text-apple-label'
            }`}
          >
            <svg aria-hidden="true" className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            <span>Indie Studio & Tools</span>
            <span className="text-[11px] font-mono px-1.5 py-0.2 rounded bg-black/5 dark:bg-white/10 text-apple-tertiary">
              {personalCount}
            </span>
          </button>
        </div>

        {/* View Switcher & Carousel Controls */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          {/* Segmented Control: Carousel vs Grid */}
          <div className="inline-flex items-center p-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.08] border border-[var(--separator)]">
            <button
              onClick={() => setViewMode('carousel')}
              className={`min-h-[44px] px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-colors flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apple-tint ${
                viewMode === 'carousel'
                  ? 'bg-white dark:bg-black text-apple-label shadow-apple-xs'
                  : 'text-apple-secondary hover:text-apple-label'
              }`}
              aria-label="Carousel Shelf View"
            >
              <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <path d="M2 10h20" />
              </svg>
              <span>Shelf</span>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`min-h-[44px] px-3.5 py-2 rounded-lg text-[13px] font-semibold transition-colors flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apple-tint ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-black text-apple-label shadow-apple-xs'
                  : 'text-apple-secondary hover:text-apple-label'
              }`}
              aria-label="Grid View"
            >
              <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
              </svg>
              <span>Grid</span>
            </button>
          </div>

          {/* Carousel Arrows (Active in Shelf view) */}
          {viewMode === 'carousel' && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => scroll('left')}
                disabled={!canScrollLeft}
                aria-label="Scroll left"
                className="w-11 h-11 rounded-full flex items-center justify-center border border-[var(--separator)] bg-black/[0.02] dark:bg-white/[0.05] text-apple-label disabled:opacity-30 disabled:cursor-not-allowed hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apple-tint"
              >
                <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <button
                onClick={() => scroll('right')}
                disabled={!canScrollRight}
                aria-label="Scroll right"
                className="w-11 h-11 rounded-full flex items-center justify-center border border-[var(--separator)] bg-black/[0.02] dark:bg-white/[0.05] text-apple-label disabled:opacity-30 disabled:cursor-not-allowed hover:bg-black/[0.06] dark:hover:bg-white/[0.1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apple-tint"
              >
                <svg aria-hidden="true" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </div>
          )}

          {/* View All GitHub Link */}
          <a
            href="https://github.com/sendotjiam"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-1.5 text-[13px] font-semibold text-apple-tint hover:underline transition-colors ml-2"
          >
            <span>GitHub</span>
            <svg aria-hidden="true" className="w-3.5 h-3.5 stroke-current stroke-2 fill-none" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17L17 7M17 7H7M17 7V17" />
            </svg>
          </a>
        </div>
      </div>

      {/* Content: Carousel Shelf Mode or Grid Mode */}
      {viewMode === 'carousel' ? (
        <div className="relative w-full">
          {/* Scrollable Shelf */}
          <div
            ref={scrollRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
            className="apple-shelf-carousel flex gap-4 sm:gap-5 overflow-x-auto pb-5 pt-1 -mx-5 px-5 sm:-mx-8 sm:px-8 cursor-grab active:cursor-grabbing select-none"
            style={{
              scrollSnapType: 'x proximity',
              WebkitOverflowScrolling: 'touch',
              touchAction: 'pan-x pan-y',
              scrollPaddingLeft: '1.25rem',
              scrollPaddingRight: '1.25rem',
              scrollbarWidth: 'none',
            }}
          >
            {filteredProjects.map((proj) => (
              <ProjectCard
                key={proj.id}
                project={proj}
                onClick={handleLinkClick}
                className="snap-start shrink-0 w-[290px] sm:w-[340px] md:w-[380px]"
              />
            ))}
          </div>

          {/* Apple-Style Pagination Indicators */}
          <div className="flex items-center justify-center gap-1 mt-5">
            {filteredProjects.map((_, index) => (
              <button
                key={index}
                onClick={() => scrollToIndex(index)}
                aria-label={`Go to slide ${index + 1}`}
                className="min-h-[44px] min-w-[32px] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apple-tint rounded-full cursor-pointer"
              >
                <span
                  className={`h-1.5 w-6 rounded-full transition-[transform,background-color] duration-300 block ${
                    activeIndex === index
                      ? 'scale-x-100 bg-[var(--shuiro)]'
                      : 'scale-x-[0.35] bg-black/20 dark:bg-white/20 hover:bg-black/40 dark:hover:bg-white/40'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* 2-Column Responsive Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
          {filteredProjects.map((proj) => (
            <ProjectCard key={proj.id} project={proj} />
          ))}
        </div>
      )}

      {compactProjects.length > 0 && (
        <div className="mt-10">
          <h4 className="text-[17px] font-bold text-apple-label mb-2">More personal projects</h4>
          <ul className="border-b border-[var(--separator)]">
            {compactProjects.map((proj) => {
              const rowClass = 'grid grid-cols-1 sm:grid-cols-[11.5rem_minmax(0,1fr)_auto] gap-x-6 gap-y-1.5 py-4 min-h-[44px] sm:items-center';
              const row = (
                <>
                  <span className="flex items-center gap-3">
                    <span aria-hidden="true" className="w-9 h-9 rounded-[22%] overflow-hidden bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/10 shrink-0 flex items-center justify-center text-[15px] font-bold text-apple-secondary">
                      {proj.logo ? (
                        <Image src={proj.logo} alt="" width={36} height={36} className="w-full h-full object-cover" />
                      ) : (
                        proj.title.charAt(0)
                      )}
                    </span>
                    <span className={`text-[15px] font-semibold text-apple-label ${proj.link ? 'group-hover:underline underline-offset-4' : ''}`}>{proj.title}</span>
                  </span>
                  <span className="text-[14px] text-apple-secondary leading-relaxed">{proj.desc}</span>
                  {proj.status && (
                    <span className="text-[13px] text-apple-secondary inline-flex items-center gap-1.5">
                      {proj.status}
                      {proj.link && (
                        <svg aria-hidden="true" className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M17 7H7M17 7V17" /></svg>
                      )}
                    </span>
                  )}
                </>
              );
              return (
                <li key={proj.id} className="border-t border-[var(--separator)]">
                  {proj.link ? (
                    <a href={proj.link} target="_blank" rel="noopener noreferrer" className={`group ${rowClass}`}>{row}</a>
                  ) : (
                    <div className={rowClass}>{row}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

interface ProjectCardProps {
  project: ProjectItem;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
}

function ProjectCard({ project, className = '', onClick }: ProjectCardProps) {
  const isInternal = Boolean(project.detailUrl);
  return (
    <Link
      href={project.detailUrl || project.link || '#'}
      target={isInternal ? undefined : '_blank'}
      rel={isInternal ? undefined : 'noopener noreferrer'}
      onClick={onClick}
      draggable={false}
      className={`apple-card group flex flex-col rounded-2xl overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apple-tint transition-transform duration-200 hover:-translate-y-0.5 ${className}`}
    >
      <div className="aspect-[2/1] shrink-0 flex items-center justify-center overflow-hidden bg-apple-grouped border-b border-[var(--separator)]">
        {project.image ? (
          <Image
            src={project.image.src}
            alt={project.image.alt}
            width={760}
            height={380}
            draggable={false}
            className="w-full h-full object-cover"
          />
        ) : project.logo ? (
          <Image
            src={project.logo}
            alt=""
            width={72}
            height={72}
            draggable={false}
            className="w-[72px] h-[72px] rounded-[22%] object-cover"
          />
        ) : null}
      </div>

      <div className="flex flex-col flex-1 px-5 pt-5 pb-5 sm:px-6">
        <h4 className="flex items-center gap-1.5 text-[17px] font-bold text-apple-label group-hover:text-apple-tint transition-colors">
          {project.title}
          {!isInternal && (
            <>
              <svg aria-hidden="true" className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17L17 7M17 7H7M17 7V17" />
              </svg>
              <span className="sr-only">(opens in a new tab)</span>
            </>
          )}
        </h4>
        {project.companyName && <p className="text-[13px] text-apple-secondary">{project.companyName}</p>}
        <p className="mt-1.5 text-[14px] text-apple-secondary leading-relaxed line-clamp-3">{project.desc}</p>
        <ul className="mt-auto pt-4 flex flex-wrap gap-1.5">
          {project.tech.slice(0, 4).map((t) => (
            <li key={t} className="px-2 py-0.5 rounded-md bg-black/[0.03] dark:bg-white/[0.05] text-[12px] font-medium text-apple-secondary">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </Link>
  );
}

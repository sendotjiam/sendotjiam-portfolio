'use client';

import { useEffect } from 'react';

const STAGGER_MS = 70;

/**
 * Turns on scroll reveals for every [data-reveal] element on the page. Targets are hidden only
 * after this mounts (the `reveals-on` class), so the page reads in full without JavaScript.
 * Each target animates in once; elements that arrive together are staggered.
 */
export default function Reveals() {
  useEffect(() => {
    const root = document.documentElement;
    if (!('IntersectionObserver' in window)) return;
    root.classList.add('reveals-on');

    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, order) => {
            const el = e.target as HTMLElement;
            el.style.transitionDelay = `${order * STAGGER_MS}ms`;
            el.classList.add('is-in');
            io.unobserve(el);
          });
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    const watch = () =>
      document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));
    watch();
    // Pick up rows rendered later (expanded details, client navigation).
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
      root.classList.remove('reveals-on');
    };
  }, []);

  return null;
}

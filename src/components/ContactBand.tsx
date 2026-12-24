import JakartaClock from '@/components/JakartaClock';

const EMAIL = 'sendotjiamis9898@gmail.com';

// Closing band: the page's primary action, set large.
export default function ContactBand() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="w-full py-9 lg:py-[60px] scroll-mt-16">
      <h2 id="contact-heading" data-reveal className="text-[13px] font-semibold text-apple-secondary">
        Get in touch
      </h2>
      <a
        href={`mailto:${EMAIL}`}
        data-reveal
        className="mt-2 inline-block max-w-full rounded-lg text-[clamp(1.375rem,5.6vw,4rem)] font-bold leading-[1.05] tracking-[-0.03em] text-apple-label [overflow-wrap:anywhere] hover:text-apple-tint transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-apple-tint"
      >
        {EMAIL}
      </a>
      <p data-reveal className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-apple-secondary">
        Open to remote iOS roles worldwide. Based in Jakarta.
      </p>
      <JakartaClock />
    </section>
  );
}

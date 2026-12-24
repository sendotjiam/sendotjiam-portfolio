'use client';

import { useEffect, useState } from 'react';

const formatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'Asia/Jakarta',
});

/** Live local time in Jakarta, so a remote visitor can see the timezone at a glance. */
export default function JakartaClock() {
  // Rendered only after mount: the server's clock would not match the visitor's first paint.
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(formatter.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <p data-reveal className="mt-3 text-[13px] text-apple-secondary tabular-nums">
      Local time in Jakarta{' '}
      <time className="font-semibold text-apple-label">{time ?? '--:--'}</time> (GMT+7)
    </p>
  );
}

import type { Metadata } from 'next';
import TinyCrewShowcase from '@/components/tiny-crew/TinyCrewShowcase';
import Footer from '@/components/Footer';
import s from '@/components/tiny-crew/tiny-crew.module.css';

const title = 'Tiny Crew: your coding agents in the MacBook notch';
const description =
  'A macOS app that shows every AI coding agent running on your Mac around the notch, with CPU and GPU load beside them.';

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    url: 'https://sendotjiam.vercel.app/tiny-crew',
    siteName: 'Sendo Tjiamis Portfolio',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title, description },
};

export default function TinyCrewPage() {
  return (
    <div>
      <TinyCrewShowcase>
        <section className={s.wrap}>
          <div className={`${s.split} ${s.section}`}>
            <div>
              <h2>Keeping it under 1% CPU</h2>
              <p>
                It runs all day, so it has to cost almost nothing. Collapsed, the release build used 0.47% CPU and 15 MB
                of memory over one minute on my Mac.
              </p>
            </div>
            <ul className={s.facts}>
              <li>
                <h3>The runner is six images</h3>
                <p>
                  Each pose is drawn once and Core Animation plays them. Tiny Crew only sets the playback speed when a new
                  CPU reading arrives.
                </p>
              </li>
              <li>
                <h3>The state marks pulse in steps</h3>
                <p>
                  A smooth fade made macOS redraw the mark on every display frame, which took about a fifth of a core at
                  120 Hz. Twelve steps per pulse look the same at this size.
                </p>
              </li>
              <li>
                <h3>Known processes are not looked up again</h3>
                <p>
                  The first version named every process on the Mac twice every five seconds and used 2.4% CPU. Now it
                  looks up only new ones, with a full check every 30 seconds.
                </p>
              </li>
            </ul>
          </div>
        </section>

        <section className={s.wrap}>
          <div className={`${s.split} ${s.section}`}>
            <div>
              <h2>What it knows about each agent</h2>
              <p>Tiny Crew reads files and processes already on your Mac. It sends nothing anywhere and changes no agent settings.</p>
            </div>
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope="col">Agent</th>
                  <th scope="col">What Tiny Crew can tell</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Claude Code, Codex</th>
                  <td>Working or idle</td>
                </tr>
                <tr>
                  <th scope="row">Any agent hosted by Orca</th>
                  <td>Working, done or waiting for input</td>
                </tr>
                <tr>
                  <th scope="row">gemini, opencode, aider, cursor-agent</th>
                  <td>Only that it is running, so it shows as Live</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </TinyCrewShowcase>
      <Footer />
    </div>
  );
}

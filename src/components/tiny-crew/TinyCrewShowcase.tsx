'use client';

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Crew, type Agent } from './Crew';
import { Glyph, IslandCard, Runner, SESSIONS, STATES, type SessionState } from './Island';
import s from './tiny-crew.module.css';

const RELEASE_URL = 'https://github.com/sendotjiam/tiny-crew/releases/latest';
const REPO_URL = 'https://github.com/sendotjiam/tiny-crew';
const FIRST_LAUNCH = `xattr -dr com.apple.quarantine "/Applications/Tiny Crew.app"
open "/Applications/Tiny Crew.app"`;

const CPU_HISTORY = [0.31, 0.33, 0.3, 0.36, 0.41, 0.38, 0.35, 0.4, 0.52, 0.61, 0.58, 0.47, 0.43, 0.4, 0.38, 0.44, 0.46, 0.41, 0.39, 0.42];

const STATE_NOTES: Record<SessionState, [string, string]> = {
  input: ['Input.', 'The agent is waiting for you.'],
  working: ['Working.', 'It is in the middle of a turn.'],
  live: ['Live.', 'It is running, but its state is unknown.'],
  idle: ['Idle.', 'It is ready for a prompt.'],
};

const CREW: [Agent, string, SessionState][] = [
  ['claude', 'Claude Code', 'input'],
  ['codex', 'Codex', 'working'],
  ['gemini', 'Gemini CLI', 'live'],
  ['opencode', 'opencode', 'idle'],
  ['aider', 'aider', 'working'],
  ['cursor', 'Cursor Agent', 'live'],
  ['antigravity', 'Antigravity', 'idle'],
];

function toggleTheme() {
  const root = document.documentElement;
  const dark = !root.classList.contains('dark');
  root.classList.toggle('dark', dark);
  root.classList.toggle('light', !dark);
  localStorage.setItem('theme', dark ? 'dark' : 'light');
}

/** The Tiny Crew page. `children` are the static sections under the interactive ones. */
export default function TinyCrewShowcase({ children }: { children: ReactNode }) {
  // Island: open at the top of the page, a pill once you scroll. Hover, click and Escape work as in the app.
  const [atTop, setAtTop] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = (atTop && !dismissed) || hovered || pinned;

  const islandRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>();

  // Demo controls
  const [cpuHistory, setCpuHistory] = useState(CPU_HISTORY);
  const [hot, setHot] = useState(false);
  const [paused, setPaused] = useState(false);
  const [urgent, setUrgent] = useState<SessionState>('input');
  const load = cpuHistory[cpuHistory.length - 1];
  const busy = load >= 0.85;
  const percent = `${Math.round(load * 100)}%`;

  // Sessions above the chosen state leave the list, as they would once dealt with.
  const sessions = SESSIONS.filter((x) => STATES.indexOf(x.state) >= STATES.indexOf(urgent));
  const working = sessions.filter((x) => x.state === 'working').length;
  const summary = urgent === 'input' ? '1 needs input' : working ? `${working} working` : `${sessions.length} active`;

  const close = () => {
    clearTimeout(hoverTimer.current);
    setPinned(false);
    setHovered(false);
    setDismissed(true);
  };

  const toggle = () => {
    if (open) return close();
    clearTimeout(hoverTimer.current);
    setDismissed(false);
    setPinned(true);
  };

  const hover = (next: boolean) => (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setHovered(next), next ? 180 : 160);
  };

  useEffect(() => {
    let wasTop = true;
    const onScroll = () => {
      const isTop = window.scrollY < 24;
      if (isTop === wasTop) return;
      wasTop = isTop;
      setAtTop(isTop);
      setDismissed(false);
      if (!isTop) {
        setPinned(false);
        setHovered(false);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(hoverTimer.current);
    };
  }, []);

  // React 18 has no `inert` prop.
  useEffect(() => {
    if (cardRef.current) cardRef.current.inert = !open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (cardRef.current?.contains(document.activeElement)) bandRef.current?.focus();
      close();
    };
    const onPointerDown = (e: globalThis.PointerEvent) => {
      if (!islandRef.current?.contains(e.target as Node)) setPinned(false);
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  // The runner turns amber after five seconds at 85% or more.
  useEffect(() => {
    if (!busy) return setHot(false);
    const timer = setTimeout(() => setHot(true), 5000);
    return () => clearTimeout(timer);
  }, [busy]);

  return (
    <div className={`${s.page} ${atTop ? s.atTop : ''}`}>
      <div className={s.rail}>
        <div ref={islandRef} className={`${s.island} ${open ? s.open : ''} ${hot ? s.hot : ''}`}>
          <div className={s.shade}>
            <div className={s.shape} onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
              <button
                ref={bandRef}
                type="button"
                className={s.band}
                onClick={toggle}
                aria-expanded={open}
                aria-controls="island-card"
                aria-label="Tiny Crew, rebuilt for the web. Show or hide the session list."
              >
                <Runner load={load} paused={paused} />
                <span className={s.percent}>{percent}</span>
                <span className={s.count}>
                  <Glyph state={urgent} />
                  {sessions.length}
                </span>
                <span className={s.summary}>{summary}</span>
              </button>
              <div ref={cardRef} id="island-card" className={s.card}>
                <IslandCard sessions={sessions} cpuHistory={cpuHistory} paused={paused} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <header className={s.bar}>
        <div className={s.wrap}>
          <Link className={s.back} href="/#projects">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span>Portfolio</span>
          </Link>
          <button className={s.theme} type="button" onClick={toggleTheme} aria-label="Switch between light and dark mode">
            <svg className={s.moon} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
            <svg className={s.sun} viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4" />
            </svg>
          </button>
        </div>
      </header>

      <main id="main-content">
        <section className={`${s.hero} ${s.wrap}`}>
          <Image className={s.icon} src="/assets/project-logo/tiny-crew-logo.png" alt="" width={88} height={88} priority />
          <h1>Tiny Crew puts coding agents in the notch.</h1>
          <p className={s.lede}>
            See which sessions are working and which are waiting for you, without leaving the app you are in.
          </p>
          <div className={s.actions}>
            <a className={s.button} href={RELEASE_URL}>
              Download for macOS
            </a>
            <a className={s.link} href={REPO_URL}>
              Source on GitHub
            </a>
          </div>
          <p className={s.note}>For Apple silicon MacBooks with a notch, on macOS 14 or later. The touch-screen MacBook Pro is not supported yet.</p>
        </section>

        <section className={`${s.closed} ${s.section} ${s.wrap}`} aria-labelledby="closed-heading">
          <h2 id="closed-heading">What it tells you while closed</h2>
          <div className={`${s.enlarged} ${hot ? s.hot : ''}`} aria-hidden="true">
            <span>
              <Runner load={load} paused={paused} />
              <span className={s.percent}>{percent}</span>
            </span>
            <span className={s.enlargedCount}>
              <Glyph state={urgent} />
              {sessions.length}
            </span>
          </div>
          <div className={s.controls}>
            <div>
              <h3>
                <label htmlFor="cpu">Left of the notch: CPU load</label>
              </h3>
              <p>The runner speeds up and leans forward as load rises. It turns amber after five seconds at 85% or more.</p>
              <div className={s.range}>
                <input
                  id="cpu"
                  type="range"
                  min="0"
                  max="100"
                  value={Math.round(load * 100)}
                  onChange={(e) => {
                    const next = Number(e.target.value) / 100;
                    setCpuHistory((history) => [...history.slice(1), next]);
                  }}
                />
                <output htmlFor="cpu">{percent}</output>
              </div>
              <button className={`${s.link} ${s.pause}`} type="button" onClick={() => setPaused(!paused)}>
                {paused ? 'Resume the animations' : 'Pause the animations'}
              </button>
            </div>
            <fieldset>
              <legend>Right of the notch: the most urgent session</legend>
              {STATES.map((state) => (
                <label key={state} className={s.option}>
                  <input
                    type="radio"
                    name="urgent"
                    value={state}
                    checked={urgent === state}
                    onChange={() => setUrgent(state)}
                  />
                  <span className={s.chip}>
                    <Glyph state={state} />
                  </span>
                  <span>
                    <b>{STATE_NOTES[state][0]}</b> {STATE_NOTES[state][1]}
                  </span>
                </label>
              ))}
            </fieldset>
          </div>
          <p className={`${s.note} ${s.disclosure}`}>
            The island on this page is a web copy with made-up sessions. The{' '}
            <a href={`${REPO_URL}#readme`}>README has a recording of the app</a>.
          </p>
        </section>

        <section className={`${s.section} ${s.wrap}`} aria-labelledby="crew-heading">
          <h2 id="crew-heading">Every agent has its own creature</h2>
          <p className={s.crewNote}>
            It types while the agent works, waves when it needs you, stands when the state is unknown and naps when idle.
          </p>
          <ul className={s.crewList}>
            {CREW.map(([agent, name, state]) => (
              <li key={agent}>
                <Crew agent={agent} state={state} paused={paused} />
                {name}
              </li>
            ))}
          </ul>
        </section>

        {children}

        <section className={s.wrap}>
          <div className={`${s.split} ${s.section}`}>
            <div>
              <h2>Install</h2>
              <p>
                The app is not notarised, so macOS blocks the first launch. The command in step 3 clears that block for
                Tiny Crew only.
              </p>
            </div>
            <ol className={s.steps}>
              <li>
                <span>
                  <a href={RELEASE_URL}>Download TinyCrew.app.zip</a> and unzip it.
                </span>
              </li>
              <li>
                <span>Move Tiny Crew.app to Applications.</span>
              </li>
              <li>
                <div>
                  Run this once in Terminal.
                  <CopyableCommand text={FIRST_LAUNCH} />
                </div>
              </li>
            </ol>
          </div>
        </section>
      </main>
    </div>
  );
}

function CopyableCommand({ text }: { text: string }) {
  const [label, setLabel] = useState('Copy');
  const preRef = useRef<HTMLPreElement>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setLabel('Copied');
    } catch {
      if (preRef.current) getSelection()?.selectAllChildren(preRef.current);
      setLabel('Selected');
    }
    setTimeout(() => setLabel('Copy'), 2000);
  };

  return (
    <div className={s.command}>
      <pre ref={preRef}>{text}</pre>
      <button type="button" className={s.copy} onClick={copy} aria-live="polite">
        {label}
      </button>
    </div>
  );
}

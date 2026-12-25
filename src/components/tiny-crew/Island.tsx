'use client';

import { useEffect, useState } from 'react';
import { Crew, type Agent } from './Crew';
import s from './tiny-crew.module.css';

/* The pieces of Tiny Crew's island, rebuilt from its Swift source:
   Tokens.swift, StriderPoses.swift, SystemLoad.swift and Demo.swift. Crew.tsx has the creatures. */

export const STATES = ['input', 'working', 'live', 'idle'] as const;
export type SessionState = (typeof STATES)[number];

const STATE_WORDS: Record<SessionState, string> = {
  input: 'Input',
  working: 'Working',
  live: 'Live',
  idle: 'Idle',
};

interface Session {
  crew: Agent;
  /** As the row shows it, beside the repository. */
  name: string;
  agent: string;
  state: SessionState;
  repo: string;
  branch: string;
  elapsed: string;
}

/** Made-up sessions, the same ones `TinyCrew --demo` shows. */
export const SESSIONS: Session[] = [
  { crew: 'claude', name: 'Claude', agent: 'Claude Code', state: 'input', repo: 'atlas-api', branch: 'fix/token-refresh', elapsed: '12m' },
  { crew: 'codex', name: 'Codex', agent: 'Codex', state: 'working', repo: 'atlas-web', branch: 'feat/checkout', elapsed: '47m' },
  { crew: 'aider', name: 'aider', agent: 'aider', state: 'live', repo: 'dotfiles', branch: 'main', elapsed: '3m' },
  { crew: 'gemini', name: 'Gemini', agent: 'Gemini CLI', state: 'live', repo: 'notebooks', branch: 'main', elapsed: '1h 35m' },
  { crew: 'claude', name: 'Claude', agent: 'Claude Code', state: 'idle', repo: 'atlas-ios', branch: 'release/2.4', elapsed: '2h 10m' },
];

const GPU_HISTORY = [0.1, 0.14, 0.12, 0.2, 0.16, 0.24, 0.15, 0.13, 0.22, 0.18, 0.12, 0.15, 0.21, 0.17, 0.13, 0.19, 0.14, 0.12, 0.16, 0.13];

/** One of the runner's six poses, from StriderPoses.swift. The y axis points up, as in the app. */
function pose(frame: number) {
  const n = (v: number) => v.toFixed(2);
  const phase = ((frame + 0.5) / 6) * 2 * Math.PI;
  const bottom = 5 + 0.7 * Math.abs(Math.sin(phase));
  const top = bottom + 7.5;
  const legs = [phase, phase + Math.PI]
    .map((a) => `M${n(9.9 + 0.9 * Math.sin(a))} ${n(bottom + 1)}L${n(9.9 + 4 * Math.sin(a))} ${n(1.5 + 2 * Math.max(0, Math.cos(a)))}`)
    .join('');
  const tails = [0.7, -1.3].map((rise) => `M6.5 ${n(top - 2)}L1.6 ${n(top - 2 + rise + 0.7 * Math.sin(2 * phase))}`).join('');
  const arm = 13.9 - 0.8 * Math.sin(phase);
  return { bottom, top, legs, tails, arm };
}

/** The runner. Speed and lean follow `load` (0 to 1) as they do in the app. */
export function Runner({ load, paused }: { load: number; paused: boolean }) {
  const [frame, setFrame] = useState(1);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const framesPerSecond = 4 + load ** 0.75 * 20;
    const timer = setInterval(() => setFrame((f) => (f + 1) % 6), 1000 / framesPerSecond);
    return () => clearInterval(timer);
  }, [load, paused]);

  const { bottom, top, legs, tails, arm } = pose(frame);
  return (
    <svg className={s.runner} viewBox="0 0 18 14" aria-hidden="true">
      <g transform={`rotate(${(14 * load).toFixed(2)} 9 14) matrix(1 0 0 -1 0 14)`}>
        <path className={s.legs} d={legs} />
        <path className={s.tails} d={tails} />
        <rect className={s.body} x="5.6" y={bottom} width="8.6" height="7.5" rx="3.75" />
        <circle className={s.body} cx={arm} cy={bottom + 1.7} r="1.1" />
        <rect className={s.cut} x="5.6" y={top - 2.5} width="8.6" height="0.8" />
        {[10.7, 12.9].map((x) => (
          <ellipse key={x} className={s.cut} cx={x} cy={top - 4.55} rx="0.75" ry="0.85" />
        ))}
      </g>
    </svg>
  );
}

export function Glyph({ state }: { state: SessionState }) {
  return (
    <svg className={`${s.glyph} ${s[state]}`} viewBox="0 0 8 8" aria-hidden="true">
      {state === 'input' && <path d="M4 .3 7.7 4 4 7.7.3 4Z" />}
      {state === 'working' && <circle cx="4" cy="4" r="3.5" />}
      {state === 'live' && <rect x=".5" y="2.5" width="7" height="3" rx="1.5" />}
      {state === 'idle' && <circle cx="4" cy="4" r="2.75" />}
    </svg>
  );
}

function Sparkline({ history, hot = false }: { history: number[]; hot?: boolean }) {
  const points = history
    .map((v, i) => `${((i * 60) / (history.length - 1)).toFixed(1)},${(0.75 + 14.5 * (1 - v)).toFixed(1)}`)
    .join(' ');
  return (
    <svg viewBox="0 0 60 16" aria-hidden="true">
      <polyline points={points} className={hot ? s.hotLine : undefined} />
    </svg>
  );
}

/** The open card below the notch: one row per session, then CPU and GPU. */
export function IslandCard({ sessions, cpuHistory, paused }: { sessions: Session[]; cpuHistory: number[]; paused: boolean }) {
  const cpu = cpuHistory[cpuHistory.length - 1];
  return (
    <>
      <ul className={s.rows} tabIndex={0} aria-label="Made-up agent sessions">
        {sessions.map((session) => (
          <li key={session.repo + session.branch} className={s.row}>
            <Crew agent={session.crew} state={session.state} paused={paused} label={session.agent} />
            <span className={s.who}>
              <span className={s.origin}>
                <b>{session.repo}</b>
                <span aria-hidden="true"> · {session.name}</span>
              </span>
              <code>{session.branch}</code>
            </span>
            <span className={s.status}>
              <span>
                <Glyph state={session.state} />
                {session.elapsed}
              </span>
              <em className={s[session.state]}>{STATE_WORDS[session.state]}</em>
            </span>
          </li>
        ))}
      </ul>
      <div className={s.load}>
        <span>
          <i>CPU</i>
          <b>{Math.round(cpu * 100)}%</b>
          <Sparkline history={cpuHistory} hot={cpu >= 0.85} />
        </span>
        <span>
          <i>GPU</i>
          <b>13%</b>
          <Sparkline history={GPU_HISTORY} />
        </span>
      </div>
    </>
  );
}

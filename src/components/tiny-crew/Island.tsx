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

type Point = [number, number];

/** One of the runner's six poses. The app's y axis points up, so y is flipped for SVG. */
function pose(frame: number) {
  const phase = ((frame % 6) / 6) * 2 * Math.PI;
  const swing = 0.75 * Math.sin(phase);
  const bob = 0.4 * Math.cos(2 * phase);
  const hip: Point = [8.6, 6.3 + bob];
  const shoulder: Point = [9, 9.8 + bob];

  const limb = (from: Point, angle: number, length: number): Point => [
    from[0] + length * Math.sin(angle),
    from[1] - length * Math.cos(angle),
  ];
  const leg = (angle: number, legPhase: number) => {
    const knee = limb(hip, angle, 2.6);
    const foot = limb(knee, angle - (0.15 + 0.9 * Math.max(0, Math.cos(legPhase))), 2.6);
    return { knee, foot };
  };
  const line = (points: Point[]) =>
    'M' + points.map(([x, y]) => `${x.toFixed(2)} ${(14 - y).toFixed(2)}`).join('L');

  const front = leg(swing, phase);
  const back = leg(-swing, phase + Math.PI);
  return {
    headY: (14 - 12 - bob).toFixed(2),
    path:
      line([shoulder, hip]) +
      line([limb(shoulder, -swing * 0.9, 3), shoulder, limb(shoulder, swing * 0.9, 3)]) +
      line([back.foot, back.knee, hip, front.knee, front.foot]),
  };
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

  const { headY, path } = pose(frame);
  return (
    <svg className={s.runner} viewBox="0 0 18 14" aria-hidden="true">
      <g transform={`rotate(${(14 * load).toFixed(2)} 9 14)`}>
        <circle cx="9.4" cy={headY} r="1.4" />
        <path d={path} />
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

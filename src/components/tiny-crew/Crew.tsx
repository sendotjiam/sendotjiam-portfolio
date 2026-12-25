'use client';

import { useEffect, useState } from 'react';
import type { SessionState } from './Island';
import s from './tiny-crew.module.css';

/* The crew, redrawn from CrewPoses.swift: one creature per agent. The agent decides the
   colour and what it wears, the state decides what it does. */

export type Agent = 'claude' | 'codex' | 'gemini' | 'opencode' | 'aider' | 'cursor' | 'antigravity';

const TINT: Record<Agent, string> = {
  claude: '#f2b48a',
  codex: '#8fe3c0',
  gemini: '#a3b8ff',
  opencode: '#f4e3a1',
  aider: '#b5dd8b',
  cursor: '#c9cdd6',
  antigravity: '#d9b3fc',
};
const INK = '#1c1c1e';
const PALE = '#f2f2f7';
const LEAF = '#5fa845';
const CAP = '#e0605a';

const FRAMES_PER_SECOND: Record<SessionState, number> = { input: 4, working: 5, live: 0, idle: 1.25 };

/** What goes behind the body. `top` is the top of the body; it is centred on x = 13. */
function Behind({ agent, top }: { agent: Agent; top: number }) {
  const tint = TINT[agent];
  switch (agent) {
    case 'claude':
      return (
        <>
          {[8, 18].map((x) => (
            <g key={x}>
              <circle cx={x} cy={top - 0.8} r="2.8" fill={tint} />
              <circle cx={x} cy={top - 0.6} r="1.3" fill="#c9764f" />
            </g>
          ))}
        </>
      );
    case 'codex':
      return (
        <>
          <path d={`M13 ${top - 1}V${top + 3.4}`} stroke={tint} strokeWidth="1.4" />
          <circle cx="13" cy={top + 4.4} r="1.7" fill={PALE} />
        </>
      );
    case 'gemini':
      return (
        <path
          fill={tint}
          d={`M5.8 ${top - 5}L6.4 ${top + 3.4}L11.6 ${top - 0.6}ZM20.2 ${top - 5}L19.6 ${top + 3.4}L14.4 ${top - 0.6}Z`}
        />
      );
    case 'aider':
      return (
        <>
          <path d={`M13 ${top - 1}V${top + 2.4}`} stroke={LEAF} strokeWidth="1.3" />
          {[-1, 1].map((side) => (
            <path
              key={side}
              fill={LEAF}
              d={`M13 ${top + 2}Q${13 + side * 1.4} ${top + 6} ${13 + side * 5} ${top + 4.6}Q${13 + side * 4.4} ${top + 1.2} 13 ${top + 2}Z`}
            />
          ))}
        </>
      );
    case 'antigravity':
      return <ellipse cx="13" cy={top + 3.2} rx="4.6" ry="1.6" stroke={PALE} strokeWidth="1.3" />;
    default:
      return null;
  }
}

/** Hats, which sit over the body. */
function Hat({ agent, top }: { agent: Agent; top: number }) {
  if (agent === 'opencode')
    return (
      <>
        <path fill={CAP} d={`M7 ${top - 2.6}C8 ${top + 4} 18 ${top + 4} 19 ${top - 2.6}Z`} />
        <path stroke={CAP} strokeWidth="1.6" d={`M15 ${top - 2.4}H22`} />
      </>
    );
  if (agent === 'cursor')
    return (
      <>
        <path fill="#6c8cff" d={`M8.8 ${top - 1.4}H17.2L13 ${top + 5.6}Z`} />
        <circle cx="13" cy={top + 5.6} r="1.3" fill={PALE} />
      </>
    );
  return null;
}

function Body({ agent, x, y, width, height }: { agent: Agent; x: number; y: number; width: number; height: number }) {
  return (
    <>
      <Behind agent={agent} top={y + height} />
      <rect x={x} y={y} width={width} height={height} rx={Math.min(width, height) / 2} fill={TINT[agent]} />
      <Hat agent={agent} top={y + height} />
    </>
  );
}

function Eyes({ y }: { y: number }) {
  return (
    <>
      {[9.9, 16.1].map((x) => (
        <g key={x}>
          <circle cx={x} cy={y} r="1.35" fill={INK} />
          <circle cx={x + 0.45} cy={y + 0.45} r="0.45" fill={PALE} />
        </g>
      ))}
    </>
  );
}

function Pose({ agent, state, frame }: { agent: Agent; state: SessionState; frame: number }) {
  const tint = TINT[agent];
  const up = frame % 2 === 1;
  const feet = <path stroke={tint} strokeWidth="3.8" d="M9.8 2h0M16.2 2h0" />;

  if (state === 'working') {
    const lift = up ? 0.5 : 0;
    return (
      <>
        <Body agent={agent} x={5} y={2.5 + lift} width={16} height={14.5} />
        <Eyes y={11.2 + lift} />
        <rect x="7" y="1" width="12" height="6.8" rx="1.4" fill="#6e7079" />
        <circle cx="13" cy="4.4" r="0.9" fill={PALE} />
        <circle cx="6.4" cy={up ? 7.6 : 5.4} r="1.8" fill={tint} />
        <circle cx="19.6" cy={up ? 5.4 : 7.6} r="1.8" fill={tint} />
      </>
    );
  }
  if (state === 'input')
    return (
      <>
        {feet}
        <path stroke={tint} strokeWidth="3" d={`M19.5 9L${[22.2, 23.4, 24.2, 23.4][frame]} 16`} />
        <Body agent={agent} x={5} y={2} width={16} height={15} />
        <Eyes y={11} />
        <circle cx="13" cy="7.4" r="1.3" fill={INK} />
      </>
    );
  if (state === 'live')
    return (
      <>
        {feet}
        <Body agent={agent} x={5} y={2} width={16} height={15} />
        <Eyes y={10.6} />
        <path stroke={INK} strokeWidth="1.1" d="M11.6 8Q13 6.4 14.4 8" />
      </>
    );
  const zx = 21 + (frame % 2) * 0.6;
  const zy = 14.5 + frame * 1.6;
  return (
    <g opacity="0.8">
      <Body agent={agent} x={3.5} y={1} width={18} height={10 + [0, 0.5, 1, 0.5][frame]} />
      <path stroke={INK} strokeWidth="1.1" d="M8 6.4Q9.5 4.8 11 6.4M14 6.4Q15.5 4.8 17 6.4" />
      <path stroke={PALE} strokeWidth="1" d={`M${zx} ${zy}h3l-3 -3h3`} />
    </g>
  );
}

/** One creature. It holds still when paused or when the reader prefers reduced motion. */
export function Crew({ agent, state, paused, label }: { agent: Agent; state: SessionState; paused: boolean; label?: string }) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const rate = FRAMES_PER_SECOND[state];
    if (paused || !rate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => setFrame((f) => (f + 1) % 4), 1000 / rate);
    return () => clearInterval(timer);
  }, [state, paused]);

  return (
    <svg className={s.crew} viewBox="0 0 26 26" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      {/* The app's y axis points up. */}
      <g transform="matrix(1 0 0 -1 0 26)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Pose agent={agent} state={state} frame={frame} />
      </g>
    </svg>
  );
}

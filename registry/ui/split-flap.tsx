'use client'

import { useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const css = `
.wefik-flap { display: inline-flex; flex-wrap: wrap; gap: 0.08em; font-variant-numeric: tabular-nums; }
.wefik-flap-cell { --h: 1.5em; position: relative; width: 1em; height: var(--h); perspective: 6em; text-align: center; color: var(--flap-ink, #fafafa); }
.wefik-flap-half { position: absolute; inset-inline: 0; height: 50%; overflow: hidden; background: var(--flap-card, #1c1c1f); backface-visibility: hidden; }
.wefik-flap-half > span { position: absolute; inset-inline: 0; height: var(--h); line-height: var(--h); }
.wefik-flap-top { top: 0; border-radius: 0.12em 0.12em 0 0; transform-origin: bottom; box-shadow: inset 0 -1px rgb(0 0 0 / 0.55); }
.wefik-flap-top > span { top: 0; }
.wefik-flap-bottom { bottom: 0; border-radius: 0 0 0.12em 0.12em; transform-origin: top; }
.wefik-flap-bottom > span { bottom: 0; }
.wefik-flap-fall { animation: wefik-flap-fall var(--flap-time) ease-in both; }
.wefik-flap-land { animation: wefik-flap-land var(--flap-time) ease-out var(--flap-time) both; }
@keyframes wefik-flap-fall { to { transform: rotateX(-90deg); filter: brightness(0.6); } }
@keyframes wefik-flap-land { from { transform: rotateX(90deg); filter: brightness(1.4); } }
`

const drum = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:-/!?'

/** The cards that pass on the way from one character to another: at most `flips`, ending on the one asked for. */
export function flapPath(from: string, to: string, flips: number): string[] {
  if (from === to) return [to]
  const end = drum.indexOf(to)
  // Something that is not on the drum, such as an accent, is reached in one turn.
  if (end < 0) return [from, to]
  const start = Math.max(drum.indexOf(from), 0)
  const distance = (end - start + drum.length) % drum.length || drum.length
  const passing = Math.min(Math.max(flips, 1), distance)
  return [from, ...Array.from({ length: passing }, (_, index) => drum[(end - passing + 1 + index + drum.length) % drum.length])]
}

function Cell({ target, flips, time, wait, running }: { target: string; flips: number; time: number; wait: number; running: boolean }) {
  const [turn, setTurn] = useState({ target: ' ', path: [' '], at: 0 })
  // A new character sets off from whatever card is showing now.
  if (running && turn.target !== target) setTurn({ target, path: flapPath(turn.path[turn.at], target, flips), at: 0 })
  const now = turn.path[turn.at]
  const next = turn.path[turn.at + 1]
  const delay = turn.at === 0 ? wait : 0

  return (
    <span className="wefik-flap-cell" style={{ '--flap-time': `${time / 2}s` } as React.CSSProperties}>
      <span className="wefik-flap-half wefik-flap-top"><span>{next ?? now}</span></span>
      <span className="wefik-flap-half wefik-flap-bottom"><span>{now}</span></span>
      {next !== undefined && (
        <span key={turn.at}>
          <span className="wefik-flap-half wefik-flap-top wefik-flap-fall" style={{ animationDelay: `${delay}s` }}><span>{now}</span></span>
          <span className="wefik-flap-half wefik-flap-bottom wefik-flap-land" style={{ animationDelay: `${delay + time / 2}s` }} onAnimationEnd={() => setTurn((current) => ({ ...current, at: current.at + 1 }))}><span>{next}</span></span>
        </span>
      )}
    </span>
  )
}

export type SplitFlapProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** What the board says. Letters are shown as capitals. */
  text: string
  /** Fixed number of cells, so a row does not change width with its text. */
  length?: number
  /** Most cards that pass before a cell settles. */
  flips?: number
  /** Seconds one card takes to turn. */
  duration?: number
  /** Seconds between one cell setting off and the next. */
  stagger?: number
  /** Colour of the cards. */
  cardColor?: string
  /** Colour of the letters. */
  textColor?: string
}

export function SplitFlap({ text, length, flips = 6, duration = 0.14, stagger = 0.04, cardColor, textColor, className, style, ...props }: SplitFlapProps) {
  const root = useRef<HTMLSpanElement>(null)
  const onScreen = useOnScreen(root)
  const motionSafe = useMotionSafe()
  const letters = [...text.toUpperCase().padEnd(length ?? 0)].slice(0, length)

  return (
    <span {...props} ref={root} data-slot="split-flap" className={cn('wefik-flap font-mono font-semibold', className)} style={{ ...(cardColor && { '--flap-card': cardColor }), ...(textColor && { '--flap-ink': textColor }), ...style } as React.CSSProperties}>
      <style href="wefik-split-flap" precedence="default">{css}</style>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="contents">
        {letters.map((letter, index) =>
          motionSafe ? (
            <Cell key={index} target={letter} flips={flips} time={duration} wait={index * stagger} running={onScreen} />
          ) : (
            <span key={index} className="wefik-flap-cell">
              <span className="wefik-flap-half wefik-flap-top"><span>{letter}</span></span>
              <span className="wefik-flap-half wefik-flap-bottom"><span>{letter}</span></span>
            </span>
          ),
        )}
      </span>
    </span>
  )
}

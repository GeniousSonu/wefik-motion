'use client'

import { useEffect, useRef } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-slot-text-style'
const css = `
@keyframes wefik-slot-spin { 0% { transform: translateY(0); } 42%, 100% { transform: translateY(calc(var(--n) * -1em)); } }
.wefik-slot { display: inline-flex; line-height: 1; }
.wefik-slot-reel { display: inline-block; height: 1em; overflow: hidden; text-align: center; -webkit-mask-image: linear-gradient(transparent, #000 18%, #000 82%, transparent); mask-image: linear-gradient(transparent, #000 18%, #000 82%, transparent); }
.wefik-slot-strip { display: block; animation: wefik-slot-spin calc(var(--cycle, 3.4s) / var(--k, 1)) cubic-bezier(0.22, 0.9, 0.3, 1) infinite; animation-delay: calc(var(--i) * 0.16s / var(--k, 1)); }
.wefik-slot-strip > span { display: block; height: 1em; }
.wefik-slot[data-active="false"] .wefik-slot-strip { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .wefik-slot-strip { animation: none; transform: translateY(calc(var(--n) * -1em)); } }
`

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

/** The same "random" letters every time, so the server and the browser draw the same reels. */
function reelLetters(index: number, count: number): string[] {
  let state = (index + 1) * 2654435761
  return Array.from({ length: count }, () => {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0
    return alphabet[state % alphabet.length]
  })
}

export type SlotTextLoaderProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** The word the reels land on. */
  text?: string
  /** Font size in pixels. */
  size?: number
  /** Colour of the letters, as a hex value. The surrounding text colour when left out. */
  color?: string
  /** 1 is the default pace; 2 is twice as fast. */
  speed?: number
  /** How many letters each reel passes before it lands. */
  spins?: number
  /** What a screen reader says. Defaults to the text. */
  label?: string
}

export function SlotTextLoader({ text = 'LOADING', size = 40, color, speed = 1, spins = 9, label, className, style, ...props }: SlotTextLoaderProps) {
  const element = useRef<HTMLSpanElement>(null)
  const onScreen = useOnScreen(element)
  const passes = Math.max(2, Math.min(24, Math.round(spins)))

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  return (
    <span
      {...props}
      ref={element}
      role="status"
      aria-label={label ?? text}
      data-slot="slot-text-loader"
      data-active={onScreen}
      style={{ fontSize: size, color, '--k': speed, ...style } as React.CSSProperties}
      className={cn('wefik-slot font-mono font-semibold tracking-tight', className)}
    >
      {[...text].map((letter, index) =>
        letter.trim() === '' ? (
          <span key={index} aria-hidden="true" style={{ width: '0.5em' }} />
        ) : (
          <span key={index} aria-hidden="true" className="wefik-slot-reel" style={{ width: '0.7em' }}>
            <span className="wefik-slot-strip" style={{ '--n': passes, '--i': index } as React.CSSProperties}>
              {reelLetters(index, passes).map((spun, position) => (
                <span key={position}>{spun}</span>
              ))}
              <span>{letter}</span>
            </span>
          </span>
        ),
      )}
    </span>
  )
}

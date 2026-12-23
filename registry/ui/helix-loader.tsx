'use client'

import { useEffect, useRef } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-helix-loader-style'
// With reduced motion the dots are paused, not stopped: the delays then hold them apart in a still helix.
const css = `
@keyframes wefik-helix {
  0%, 100% { transform: translateY(calc(var(--s) * -0.38)) scale(1); opacity: 1; }
  25%, 75% { transform: translateY(0) scale(0.55); opacity: 0.4; }
  50% { transform: translateY(calc(var(--s) * 0.38)) scale(1); opacity: 1; }
}
@keyframes wefik-helix-rung { 0%, 50%, 100% { transform: translate(-50%, -50%) scaleY(1); } 25%, 75% { transform: translate(-50%, -50%) scaleY(0); } }
.wefik-helix { --T: calc(2.4s / var(--k, 1)); display: inline-flex; align-items: center; gap: calc(var(--s) * 0.13); height: var(--s); }
.wefik-helix-col { position: relative; width: calc(var(--s) * 0.11); height: 100%; }
.wefik-helix-dot { position: absolute; left: 0; top: calc(50% - var(--s) * 0.055); width: 100%; aspect-ratio: 1; border-radius: 50%; background: currentColor; animation: wefik-helix var(--T) ease-in-out infinite; animation-delay: calc(var(--T) * var(--i) * -0.07); }
.wefik-helix-dot[data-strand="b"] { animation-delay: calc(var(--T) * (var(--i) * -0.07 - 0.5)); }
.wefik-helix-rung { position: absolute; left: 50%; top: 50%; width: max(1.5px, calc(var(--s) * 0.02)); height: calc(var(--s) * 0.76); background: currentColor; opacity: 0.25; transform: translate(-50%, -50%); animation: wefik-helix-rung var(--T) ease-in-out infinite; animation-delay: calc(var(--T) * var(--i) * -0.07); }
.wefik-helix[data-active="false"] * { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .wefik-helix * { animation-play-state: paused !important; } }
`

export type HelixLoaderProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** Height in pixels. The width follows from the number of rungs. */
  size?: number
  /** Colour of the strands, as a hex value. The surrounding text colour when left out. */
  color?: string
  /** 1 is the default pace; 2 is twice as fast. */
  speed?: number
  /** How many rungs the helix has. */
  rungs?: number
  /** What a screen reader says. */
  label?: string
}

export function HelixLoader({ size = 72, color, speed = 1, rungs = 10, label = 'Loading', className, style, ...props }: HelixLoaderProps) {
  const element = useRef<HTMLSpanElement>(null)
  const onScreen = useOnScreen(element)
  const count = Math.max(4, Math.min(20, Math.round(rungs)))

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  return (
    <span {...props} ref={element} role="status" aria-label={label} data-slot="helix-loader" data-active={onScreen} style={{ color, '--s': `${size}px`, '--k': speed, ...style } as React.CSSProperties} className={cn('wefik-helix', className)}>
      {Array.from({ length: count }, (_, index) => (
        <span key={index} aria-hidden="true" className="wefik-helix-col" style={{ '--i': index } as React.CSSProperties}>
          <span className="wefik-helix-rung" />
          <span className="wefik-helix-dot" data-strand="a" />
          <span className="wefik-helix-dot" data-strand="b" />
        </span>
      ))}
    </span>
  )
}

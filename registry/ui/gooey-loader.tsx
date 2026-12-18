'use client'

import { useEffect, useId, useRef } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-gooey-loader-style'
const css = `
@keyframes wefik-goo-orbit { to { transform: rotate(360deg); } }
@keyframes wefik-goo-out {
  0%, 100% { transform: rotate(var(--a)) translateX(0) scale(0.55); }
  50% { transform: rotate(var(--a)) translateX(27px) scale(0.85); }
}
@keyframes wefik-goo-core { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.22); } }
.wefik-goo-spin, .wefik-goo-core, .wefik-goo-dot { transform-box: view-box; transform-origin: 50px 50px; }
.wefik-goo-spin { animation: wefik-goo-orbit calc(5s / var(--k, 1)) linear infinite; }
.wefik-goo-core { animation: wefik-goo-core calc(1.8s / var(--k, 1)) ease-in-out infinite; }
.wefik-goo-dot { animation: wefik-goo-out calc(1.8s / var(--k, 1)) ease-in-out infinite; animation-delay: calc(var(--i) * -0.36s / var(--k, 1)); }
.wefik-gooey[data-active="false"] * { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .wefik-gooey * { animation: none !important; } }
`

export type GooeyLoaderProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** Width and height in pixels. */
  size?: number
  /** Colour of the blobs, as a hex value. The surrounding text colour when left out. */
  color?: string
  /** 1 is the default pace; 2 is twice as fast. */
  speed?: number
  /** How many blobs pinch off from the core. */
  blobs?: number
  /** What a screen reader says. */
  label?: string
}

export function GooeyLoader({ size = 88, color, speed = 1, blobs = 5, label = 'Loading', className, style, ...props }: GooeyLoaderProps) {
  const element = useRef<HTMLSpanElement>(null)
  const onScreen = useOnScreen(element)
  // An id with colons cannot be used inside url(#…).
  const filter = `wefik-goo-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const count = Math.max(2, Math.min(8, Math.round(blobs)))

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
      aria-label={label}
      data-slot="gooey-loader"
      data-active={onScreen}
      style={{ width: size, height: size, color, '--k': speed, ...style } as React.CSSProperties}
      className={cn('wefik-gooey inline-block', className)}
    >
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" focusable="false" className="overflow-visible">
        <defs>
          <filter id={filter} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="blur" />
            <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
          </filter>
        </defs>
        <g filter={`url(#${filter})`} fill="currentColor">
          <g className="wefik-goo-spin">
            <circle className="wefik-goo-core" cx="50" cy="50" r="15" />
            {Array.from({ length: count }, (_, index) => (
              <circle key={index} className="wefik-goo-dot" cx="50" cy="50" r="10" style={{ '--a': `${(360 / count) * index}deg`, '--i': index } as React.CSSProperties} />
            ))}
          </g>
        </g>
      </svg>
    </span>
  )
}

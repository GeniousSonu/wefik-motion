'use client'

import { useRef } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const css = `
.wefik-marquee { overflow: hidden; mask-image: linear-gradient(90deg, transparent, #000 80px calc(100% - 80px), transparent); }
.wefik-marquee-track { display: flex; gap: var(--mg, 32px); width: max-content; }
.wefik-marquee-track[data-row="even"] { animation: wefik-marquee-left var(--md, 28s) linear infinite; }
.wefik-marquee-track[data-row="odd"] { animation: wefik-marquee-right var(--md, 36s) linear infinite; }
.wefik-marquee[data-paused="true"] .wefik-marquee-track { animation-play-state: paused; }
.wefik-marquee[data-hold] .wefik-marquee-track:hover { animation-play-state: paused; }
@keyframes wefik-marquee-left { 0% { transform: translateX(0); } 100% { transform: translateX(calc(-50% - var(--mg, 32px) / 2)); } }
@keyframes wefik-marquee-right { 0% { transform: translateX(calc(-50% - var(--mg, 32px) / 2)); } 100% { transform: translateX(0); } }
.wefik-marquee-logo { flex: none; display: flex; align-items: center; justify-content: center; height: var(--mh, 48px); padding: 0 24px;
  font-size: var(--mfs, 1.0625rem); font-weight: 700; letter-spacing: -0.02em;
  opacity: 0.75; transition: opacity 0.2s; white-space: nowrap; }
.wefik-marquee-logo:hover { opacity: 0.75; }
@media (prefers-reduced-motion: reduce) { .wefik-marquee-track { animation: none !important; } }
`

export type LogoItem = {
  /** Wordmark text or any node. */
  name: string | React.ReactNode
}

export type LogoMarqueeProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  items: LogoItem[]
  /** Two rows of logos, with the second row moving in the opposite direction. */
  rows?: 1 | 2
  /** Height of each logo slot in pixels. */
  logoHeight?: number
  /** Animation duration for the first row in seconds. */
  duration?: number
  /** Pause when hovered. */
  pauseOnHover?: boolean
}

/** A strip of logos with edge fade, optionally in two rows moving in opposite directions. */
export function LogoMarquee({ items, rows = 2, logoHeight = 48, duration = 28, pauseOnHover = true, className, style, ...props }: LogoMarqueeProps) {
  const root = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(root)

  const rowDurs = [duration, Math.round(duration * 1.3)]

  return (
    <>
      <style href="wefik-logo-marquee" precedence="default">{css}</style>
      <div
        {...props}
        ref={root}
        data-slot="logo-marquee"
        data-paused={!onScreen || undefined}
        data-hold={pauseOnHover || undefined}
        className={cn('wefik-marquee', className)}
        style={style}
      >
        {Array.from({ length: rows }).map((_, row) => (
          <div
            key={row}
            className="wefik-marquee-track"
            data-row={row % 2 === 0 ? 'even' : 'odd'}
            style={{ '--md': `${rowDurs[row]}s`, '--mh': `${logoHeight}px` } as React.CSSProperties}
          >
            {/* Two copies for seamless loop */}
            {[0, 1].map((pass) =>
              items.map((item, i) => (
                <div key={`${pass}-${i}`} className="wefik-marquee-logo" aria-hidden={pass === 1}>
                  {item.name}
                </div>
              ))
            )}
          </div>
        ))}
      </div>
    </>
  )
}

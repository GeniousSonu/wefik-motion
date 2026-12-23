'use client'

import { useEffect, useRef, type HTMLAttributes } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
.wefik-ticker { overflow: hidden; white-space: nowrap; display: flex; }
.wefik-ticker-track { display: inline-flex; gap: var(--wefik-ticker-gap, 2em); animation: wefik-ticker-scroll var(--wefik-ticker-dur, 20s) linear infinite; }
.wefik-ticker-track[data-paused="true"] { animation-play-state: paused; }
.wefik-ticker[data-reverse="true"] .wefik-ticker-track { animation-direction: reverse; }
@keyframes wefik-ticker-scroll { 0% { transform: translateX(0); } 100% { transform: translateX(calc(-50% - var(--wefik-ticker-gap, 2em) / 2)); } }
@media (prefers-reduced-motion: reduce) { .wefik-ticker-track { animation: none; } }
`

function Sep({ sep }: { sep: string }) {
  return <span className="opacity-30 select-none" aria-hidden="true">{sep}</span>
}

export type TextTickerProps = HTMLAttributes<HTMLDivElement> & {
  /** Array of phrases to scroll. */
  items: string[]
  /** Pixels per second. */
  speed?: number
  /** Separator between items. */
  separator?: string
  /** Direction: left (default) or right. */
  direction?: 'left' | 'right'
  /** Gap between items as a CSS value. */
  gap?: string
}

export function TextTicker({
  items,
  speed = 60,
  separator = '·',
  direction = 'left',
  gap = '2em',
  className,
  style,
  ...props
}: TextTickerProps) {
  const ref = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(ref)
  const motionSafe = useMotionSafe()

  // Measure and set a duration based on content width + speed
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    // We duplicate items; full width / speed = duration for one pass
    const width = track.scrollWidth / 2
    const dur = width / speed
    track.style.setProperty('--wefik-ticker-dur', `${dur}s`)
  }, [items, speed, gap])

  // Doubled items so the loop is seamless
  const all = [...items, ...items]

  return (
    <>
      <style href="wefik-text-ticker" precedence="default">{css}</style>
      <div
        {...props}
        ref={ref}
        data-slot="text-ticker"
        data-reverse={direction === 'right'}
        className={cn('wefik-ticker', className)}
        style={style}
      >
        <div
          ref={trackRef}
          className="wefik-ticker-track"
          data-paused={!onScreen || !motionSafe}
          style={{ '--wefik-ticker-gap': gap } as React.CSSProperties}
          onPointerEnter={() => { if (trackRef.current) trackRef.current.dataset.paused = 'true' }}
          onPointerLeave={() => { if (trackRef.current) trackRef.current.dataset.paused = (!onScreen || !motionSafe).toString() }}
          onFocus={() => { if (trackRef.current) trackRef.current.dataset.paused = 'true' }}
          onBlur={() => { if (trackRef.current) trackRef.current.dataset.paused = (!onScreen || !motionSafe).toString() }}
        >
          {all.map((item, i) => (
            <span key={i} className="inline-flex items-center gap-[var(--wefik-ticker-gap)]">
              <span>{item}</span>
              {i < all.length - 1 && <Sep sep={separator} />}
            </span>
          ))}
        </div>
      </div>
    </>
  )
}

'use client'

import { useEffect, useRef } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-radar-loader-style'
const css = `
@keyframes wefik-radar-spin { to { transform: rotate(360deg); } }
@keyframes wefik-radar-blip { 0% { opacity: 1; transform: translate(-50%, -50%) scale(1.6); } 40%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(1); } }
.wefik-radar { --T: calc(2.6s / var(--k, 1)); position: relative; display: inline-block; border-radius: 50%; border: 1.5px solid color-mix(in srgb, currentColor 45%, transparent); }
.wefik-radar-grid { position: absolute; inset: 0; border-radius: 50%; opacity: 0.22;
  background: radial-gradient(circle, transparent 31%, currentColor 31% calc(31% + 1px), transparent calc(31% + 1px) 64%, currentColor 64% calc(64% + 1px), transparent calc(64% + 1px)),
    linear-gradient(currentColor, currentColor) center / 1px 100% no-repeat, linear-gradient(currentColor, currentColor) center / 100% 1px no-repeat; }
.wefik-radar-sweep { position: absolute; inset: 0; border-radius: 50%; background: conic-gradient(from 0deg, transparent 0deg 250deg, color-mix(in srgb, currentColor 55%, transparent) 360deg); animation: wefik-radar-spin var(--T) linear infinite; }
.wefik-radar-sweep::after { content: ""; position: absolute; left: calc(50% - 0.75px); top: 0; width: 1.5px; height: 50%; background: currentColor; }
.wefik-radar-core { position: absolute; left: 50%; top: 50%; width: 7%; aspect-ratio: 1; margin: -3.5% 0 0 -3.5%; border-radius: 50%; background: currentColor; }
.wefik-radar-blip { position: absolute; width: 8%; aspect-ratio: 1; border-radius: 50%; background: currentColor; opacity: 0; animation: wefik-radar-blip var(--T) ease-out infinite; animation-delay: calc(var(--T) * (var(--p) - 1)); }
.wefik-radar[data-active="false"] * { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .wefik-radar-sweep, .wefik-radar-blip { animation: none; } .wefik-radar-blip { opacity: 0.7; } }
`

// Where each blip sits: clockwise from the top, and how far from the middle.
const spots = [
  { angle: 40, radius: 0.62 },
  { angle: 125, radius: 0.34 },
  { angle: 200, radius: 0.7 },
  { angle: 290, radius: 0.5 },
  { angle: 335, radius: 0.28 },
  { angle: 85, radius: 0.78 },
]

export type RadarLoaderProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** Width and height in pixels. */
  size?: number
  /** Colour of the radar, as a hex value. The surrounding text colour when left out. */
  color?: string
  /** 1 is the default pace; 2 is twice as fast. */
  speed?: number
  /** How many blips light up as the sweep passes, up to 6. */
  blips?: number
  /** What a screen reader says. */
  label?: string
}

export function RadarLoader({ size = 88, color, speed = 1, blips = 4, label = 'Loading', className, style, ...props }: RadarLoaderProps) {
  const element = useRef<HTMLSpanElement>(null)
  const onScreen = useOnScreen(element)
  const shown = spots.slice(0, Math.max(0, Math.min(spots.length, Math.round(blips))))

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  return (
    <span {...props} ref={element} role="status" aria-label={label} data-slot="radar-loader" data-active={onScreen} style={{ width: size, height: size, color, '--k': speed, ...style } as React.CSSProperties} className={cn('wefik-radar', className)}>
      <span aria-hidden="true" className="wefik-radar-grid" />
      <span aria-hidden="true" className="wefik-radar-sweep" />
      <span aria-hidden="true" className="wefik-radar-core" />
      {shown.map((spot, index) => {
        const turn = (spot.angle * Math.PI) / 180
        return (
          <span
            key={index}
            aria-hidden="true"
            className="wefik-radar-blip"
            style={{ left: `${50 + Math.sin(turn) * spot.radius * 50}%`, top: `${50 - Math.cos(turn) * spot.radius * 50}%`, '--p': spot.angle / 360 } as React.CSSProperties}
          />
        )
      })}
    </span>
  )
}

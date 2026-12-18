'use client'

import { useEffect, useRef } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-ring-loader-style'
const css = `
@property --wefik-v { syntax: "<number>"; inherits: false; initial-value: 0; }
@keyframes wefik-ring-spin { to { transform: rotate(360deg); } }
.wefik-ring { position: relative; display: inline-grid; place-items: center; }
.wefik-ring-band { position: absolute; border-radius: 50%; -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - var(--t)), #000 calc(100% - var(--t) + 0.5px)); mask: radial-gradient(farthest-side, transparent calc(100% - var(--t)), #000 calc(100% - var(--t) + 0.5px)); }
.wefik-ring-comet { inset: 0; background: conic-gradient(from 0deg, transparent 0%, currentColor 100%); animation: wefik-ring-spin calc(1.1s / var(--k, 1)) linear infinite; }
.wefik-ring-comet::after { content: ""; position: absolute; top: 0; left: 50%; width: var(--t); height: var(--t); margin-left: calc(var(--t) / -2); border-radius: 50%; background: currentColor; }
.wefik-ring-inner { inset: 22%; --t: calc(var(--t0) * 0.7); background: conic-gradient(from 0deg, transparent 0%, currentColor 100%); opacity: 0.45; animation: wefik-ring-spin calc(1.7s / var(--k, 1)) linear infinite reverse; }
.wefik-ring-track { inset: 0; background: color-mix(in srgb, currentColor 14%, transparent); }
.wefik-ring-fill { inset: 0; background: conic-gradient(currentColor calc(var(--wefik-v) * 1%), transparent 0); transition: --wefik-v 0.6s cubic-bezier(0.22, 1, 0.36, 1); }
.wefik-ring[data-active="false"] * { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .wefik-ring-comet, .wefik-ring-inner { animation: none; } .wefik-ring-fill { transition: none; } }
`

export type RingLoaderProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** Width and height in pixels. */
  size?: number
  /** Thickness of the ring in pixels. */
  thickness?: number
  /** Colour of the ring, as a hex value. The surrounding text colour when left out. */
  color?: string
  /** 1 is the default pace; 2 is twice as fast. */
  speed?: number
  /** Progress from 0 to 100. Leave it out for a ring that spins until the work is done. */
  value?: number
  /** Write the percentage in the middle of a ring that has a value. */
  showValue?: boolean
  /** What a screen reader says. */
  label?: string
}

export function RingLoader({ size = 88, thickness = 4, color, speed = 1, value, showValue = true, label = 'Loading', className, style, ...props }: RingLoaderProps) {
  const element = useRef<HTMLSpanElement>(null)
  const onScreen = useOnScreen(element)
  const determinate = typeof value === 'number'
  const percent = determinate ? Math.min(100, Math.max(0, value)) : 0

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
      role={determinate ? 'progressbar' : 'status'}
      aria-label={label}
      aria-valuemin={determinate ? 0 : undefined}
      aria-valuemax={determinate ? 100 : undefined}
      aria-valuenow={determinate ? Math.round(percent) : undefined}
      data-slot="ring-loader"
      data-active={onScreen}
      style={{ width: size, height: size, color, '--t': `${thickness}px`, '--t0': `${thickness}px`, '--k': speed, ...style } as React.CSSProperties}
      className={cn('wefik-ring', className)}
    >
      {determinate ? (
        <>
          <span aria-hidden="true" className="wefik-ring-band wefik-ring-track" />
          <span aria-hidden="true" className="wefik-ring-band wefik-ring-fill" style={{ '--wefik-v': percent } as React.CSSProperties} />
          {showValue && (
            <span aria-hidden="true" className="relative font-medium tabular-nums" style={{ fontSize: size * 0.26 }}>
              {Math.round(percent)}%
            </span>
          )}
        </>
      ) : (
        <>
          <span aria-hidden="true" className="wefik-ring-band wefik-ring-comet" />
          <span aria-hidden="true" className="wefik-ring-band wefik-ring-inner" />
        </>
      )}
    </span>
  )
}

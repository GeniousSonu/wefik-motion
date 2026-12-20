'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

// A long row of glass panes stands one behind another, seen from the side, their edges lit in neon. Each pane is two
// faces a few pixels apart, which reads as the thickness of the glass. A slow wave runs down the row, lifting each
// pane in turn, the panes far from the focus are out of focus, and the whole row turns a little towards the pointer.
// It is all CSS 3D: no canvas, and the browser does the perspective.
const css = `
@keyframes wefik-panes-bob {
  from { translate: 0 calc(var(--wefik-panes-wave) * -1); }
  to { translate: 0 var(--wefik-panes-wave); }
}
.wefik-panes-pane {
  animation: wefik-panes-bob var(--wefik-panes-period) ease-in-out infinite alternate;
}
.wefik-panes[data-paused] .wefik-panes-pane { animation-play-state: paused; }
.wefik-panes-row { transition: transform 900ms cubic-bezier(0.2, 0.7, 0.2, 1); }
@media (prefers-reduced-motion: reduce) {
  .wefik-panes-pane { animation: none; }
  .wefik-panes-row { transition: none; }
}
`

export type NeonPanesProps = React.ComponentProps<'div'> & {
  /** Colour of the glass and its glow, as a hex value. */
  color?: string
  /** Colour of the lit edges. */
  edgeColor?: string
  /** Colour behind the panes. */
  backgroundColor?: string
  /** How many panes stand in the row. */
  count?: number
  /** Height of a pane in pixels. */
  size?: number
  /** Width of a pane as a share of its height. */
  aspect?: number
  /** Space between one pane and the next, in pixels. */
  gap?: number
  /** Corner radius of the panes, in pixels. */
  radius?: number
  /** How thick the glass is, in pixels. */
  thickness?: number
  /** How far round the row is turned, in degrees. 0 looks straight down it; 90 sees it side on. */
  angle?: number
  /** How far the row leans, in degrees. */
  tilt?: number
  /** How high the wave lifts each pane, in pixels. 0 holds them level. */
  wave?: number
  /** How fast the wave runs down the row. 0 holds it still. */
  speed?: number
  /** How strongly the panes glow, from 0 to 1. */
  glow?: number
  /** How blurred the panes far from the focus are, from 0 to 1. */
  depthBlur?: number
  /** The row turns a little towards the pointer. */
  interactive?: boolean
}

export function NeonPanes({
  color = '#8a3dff',
  edgeColor = '#d2b4ff',
  backgroundColor = '#030106',
  count = 16,
  size = 380,
  aspect = 0.62,
  gap = 52,
  radius = 16,
  thickness = 7,
  angle = 58,
  tilt = 24,
  wave = 16,
  speed = 1,
  glow = 0.7,
  depthBlur = 0.6,
  interactive = true,
  className,
  style,
  children,
  ...props
}: NeonPanesProps) {
  const root = useRef<HTMLDivElement>(null)
  const row = useRef<HTMLDivElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })
  const panes = Math.max(2, Math.min(40, Math.round(count)))
  const moving = motionSafe && onScreen && speed > 0 && wave > 0

  // The panes sit behind the content, so the window is what hears the pointer. Only the row's turn changes, through
  // two custom properties; the CSS transition does the easing.
  useEffect(() => {
    const target = row.current
    if (!target) return
    const rest = () => {
      target.style.setProperty('--wefik-panes-px', '0')
      target.style.setProperty('--wefik-panes-py', '0')
    }
    if (!interactive || !motionSafe) return rest()
    const follow = (event: PointerEvent) => {
      const box = root.current?.getBoundingClientRect()
      if (!box?.width || !box.height) return
      const x = (event.clientX - box.left) / box.width
      const y = (event.clientY - box.top) / box.height
      if (x < 0 || y < 0 || x > 1 || y > 1) return rest()
      target.style.setProperty('--wefik-panes-px', ((x - 0.5) * 2).toFixed(3))
      target.style.setProperty('--wefik-panes-py', ((y - 0.5) * 2).toFixed(3))
    }
    const events = new AbortController()
    const passive = { passive: true, signal: events.signal }
    window.addEventListener('pointermove', follow, passive)
    window.addEventListener('blur', rest, passive)
    document.documentElement.addEventListener('pointerleave', rest, passive)
    return () => {
      events.abort()
      rest()
    }
  }, [interactive, motionSafe])

  const width = size * aspect
  const period = 3.2 / Math.max(speed, 0.05)
  // Sharpest two thirds of the way down the row, towards the viewer.
  const focus = (panes - 1) * 0.68
  const shine = Math.max(0, Math.min(1, glow))
  const face = (back: boolean): React.CSSProperties => ({
    position: 'absolute',
    inset: 0,
    borderRadius: radius,
    transform: back ? `translateZ(${-thickness}px)` : undefined,
    border: `${back ? 1.5 : 2}px solid color-mix(in srgb, ${edgeColor} ${back ? 55 : 100}%, transparent)`,
    background: back
      ? 'transparent'
      : `linear-gradient(160deg, color-mix(in srgb, ${color} 14%, transparent), color-mix(in srgb, ${backgroundColor} 55%, transparent) 45%, color-mix(in srgb, ${color} 9%, transparent))`,
    boxShadow: back
      ? `0 0 ${(10 * shine).toFixed(1)}px color-mix(in srgb, ${color} 45%, transparent)`
      : `0 0 ${(22 * shine).toFixed(1)}px color-mix(in srgb, ${color} 65%, transparent), inset 0 0 ${(16 * shine).toFixed(1)}px color-mix(in srgb, ${color} 50%, transparent)`,
  })

  return (
    <div
      {...props}
      ref={root}
      data-paused={moving ? undefined : ''}
      style={{ backgroundColor, ...style }}
      className={cn('wefik-panes relative isolate overflow-hidden', className)}
    >
      <style href="wefik-neon-panes" precedence="default">
        {css}
      </style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 grid place-items-center" style={{ perspective: size * 4 }}>
        <div
          ref={row}
          className="wefik-panes-row relative"
          style={{
            width,
            height: size,
            transformStyle: 'preserve-3d',
            transform: `rotateZ(${tilt}deg) rotateX(calc(var(--wefik-panes-py, 0) * -10deg)) rotateY(calc(${angle}deg + var(--wefik-panes-px, 0) * 14deg))`,
          }}
        >
          {Array.from({ length: panes }, (_, i) => {
            const blur = Math.min(8, Math.abs(i - focus) * depthBlur * 0.55)
            return (
              <div
                key={i}
                className="wefik-panes-pane absolute inset-0"
                style={
                  {
                    transformStyle: 'preserve-3d',
                    transform: `translateZ(${((i - (panes - 1) / 2) * gap).toFixed(1)}px)`,
                    filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
                    '--wefik-panes-wave': `${wave}px`,
                    '--wefik-panes-period': `${period.toFixed(2)}s`,
                    // Negative delays start every pane part-way through, so the wave is already running down the row.
                    animationDelay: `${(-(i / panes) * period * 2).toFixed(2)}s`,
                  } as React.CSSProperties
                }
              >
                <div style={face(true)} />
                <div style={face(false)} />
              </div>
            )
          })}
        </div>
      </div>
      {children}
    </div>
  )
}

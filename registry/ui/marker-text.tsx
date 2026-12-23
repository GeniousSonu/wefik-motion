'use client'

import { useRef, type HTMLAttributes } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
.wefik-marker { position: relative; display: inline; white-space: nowrap; }
.wefik-marker svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.wefik-marker path, .wefik-marker ellipse, .wefik-marker line {
  stroke-dasharray: 1; stroke-dashoffset: 1;
  transition: stroke-dashoffset var(--wefik-mk-dur, 0.6s) cubic-bezier(0.4, 0, 0.2, 1);
  fill: none; stroke-width: 8; stroke-linecap: round; }
.wefik-marker[data-visible="true"] path,
.wefik-marker[data-visible="true"] ellipse,
.wefik-marker[data-visible="true"] line { stroke-dashoffset: 0; }
@media (prefers-reduced-motion: reduce) {
  .wefik-marker path, .wefik-marker ellipse, .wefik-marker line { transition: none; stroke-dashoffset: 0; }
}
`

function HighlightSvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
      <path d="M2 10 Q50 5 98 10 Q50 15 2 10" pathLength="1" stroke={color} strokeOpacity="0.4" fill={color} fillOpacity="0.25" style={{ transition: 'none', strokeDasharray: 'none', strokeDashoffset: 'unset' }} />
    </svg>
  )
}

function UnderlineSvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 100 8" preserveAspectRatio="none" style={{ top: 'auto', height: '0.25em', bottom: '-0.1em' }} aria-hidden="true">
      <path d="M2 4 Q50 1 98 6" pathLength="1" stroke={color} strokeWidth="4" />
    </svg>
  )
}

function CircleSvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" style={{ inset: '-10% -5%', width: '110%', height: '120%' }} aria-hidden="true">
      <ellipse cx="50" cy="16" rx="47" ry="14" pathLength="1" stroke={color} strokeWidth="3" />
    </svg>
  )
}

function StrikeSvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 100 20" preserveAspectRatio="none" style={{ top: '40%', height: '0.2em' }} aria-hidden="true">
      <line x1="0" y1="10" x2="100" y2="10" pathLength="1" stroke={color} strokeWidth="4" />
    </svg>
  )
}

export type MarkerTextProps = HTMLAttributes<HTMLSpanElement> & {
  /** The marker style to apply. */
  effect?: 'highlight' | 'underline' | 'circle' | 'strike'
  /** Stroke/fill colour. Defaults to currentColor. */
  color?: string
  /** Animation duration in seconds. */
  duration?: number
}

export function MarkerText({ children, effect = 'highlight', color = '#facc15', duration = 0.6, className, style, ...props }: MarkerTextProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const onScreen = useOnScreen(ref)
  const motionSafe = useMotionSafe()
  const visible = onScreen || !motionSafe

  return (
    <>
      <style href="wefik-marker-text" precedence="default">{css}</style>
      <span
        {...props}
        ref={ref}
        data-slot="marker-text"
        data-visible={visible}
        className={cn('wefik-marker', className)}
        style={{ '--wefik-mk-dur': `${duration}s`, ...style } as React.CSSProperties}
      >
        {children}
        {effect === 'highlight' && <HighlightSvg color={color} />}
        {effect === 'underline' && <UnderlineSvg color={color} />}
        {effect === 'circle' && <CircleSvg color={color} />}
        {effect === 'strike' && <StrikeSvg color={color} />}
      </span>
    </>
  )
}

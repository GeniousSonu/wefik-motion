'use client'

import { useId, useRef } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const css = `
.wefik-circular { animation: wefik-circular var(--turn) linear infinite; transform-origin: center; }
.wefik-circular[data-active="false"] { animation-play-state: paused; }
@media (hover: hover) { [data-pause="true"]:hover > .wefik-circular { animation-play-state: paused; } }
@keyframes wefik-circular { to { transform: rotate(1turn); } }
@media (prefers-reduced-motion: reduce) { .wefik-circular { animation: none; } }
`

export type CircularTextProps = React.HTMLAttributes<HTMLDivElement> & {
  /** The words around the ring. They are spread to meet end to end. */
  text: string
  /** Width of the ring in pixels. */
  size?: number
  fontSize?: number
  /** Seconds for one turn. */
  duration?: number
  direction?: 'clockwise' | 'counter'
  /** Holds still under the mouse. */
  pauseOnHover?: boolean
  /** Shown in the middle, standing still. */
  children?: React.ReactNode
}

export function CircularText({ text, size = 180, fontSize = 14, duration = 14, direction = 'clockwise', pauseOnHover = true, children, className, style, ...props }: CircularTextProps) {
  const root = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(root)
  const id = useId()
  const radius = size / 2 - fontSize
  const middle = size / 2
  return (
    <div {...props} ref={root} data-slot="circular-text" data-pause={pauseOnHover} className={cn('relative grid shrink-0 place-items-center', className)} style={{ width: size, height: size, ...style }}>
      <style href="wefik-circular-text" precedence="default">{css}</style>
      <span className="sr-only">{text}</span>
      <svg aria-hidden="true" viewBox={`0 0 ${size} ${size}`} data-active={onScreen} className="wefik-circular absolute inset-0 overflow-visible" style={{ '--turn': `${duration}s`, animationDirection: direction === 'counter' ? 'reverse' : undefined } as React.CSSProperties}>
        <path id={id} fill="none" d={`M${middle} ${middle - radius}a${radius} ${radius} 0 1 1 -0.01 0`} />
        <text fontSize={fontSize} fill="currentColor">
          {/* One run of text on a curve, so joined scripts keep their shape. A little short of the full circle, or the last letter would drop off the end. */}
          <textPath href={`#${id}`} textLength={Math.floor(2 * Math.PI * radius - fontSize * 0.4)}>
            {text}
          </textPath>
        </text>
      </svg>
      {children}
    </div>
  )
}

'use client'

import { useRef, type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-weight-text { display: inline; }
.wefik-weight-char {
  display: inline-block; white-space: pre;
  transition: font-weight var(--wefik-wt-dur, 0.15s) ease, font-variation-settings var(--wefik-wt-dur, 0.15s) ease;
}
`

export type WeightTextProps = HTMLAttributes<HTMLSpanElement> & {
  /** Minimum font weight (default weight, away from pointer). */
  minWeight?: number
  /** Maximum font weight (at pointer). */
  maxWeight?: number
  /** Radius of effect in pixels. */
  radius?: number
  /** Transition duration in seconds. */
  duration?: number
}

export function WeightText({
  children,
  minWeight = 100,
  maxWeight = 900,
  radius = 80,
  duration = 0.15,
  className,
  style,
  ...props
}: WeightTextProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const charRefs = useRef<(HTMLSpanElement | null)[]>([])

  const text = typeof children === 'string' ? children : ''
  const chars = [...text]

  function handlePointerMove(e: React.PointerEvent<HTMLSpanElement>) {
    charRefs.current.forEach((el) => {
      if (!el) return
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy)
      const t = Math.max(0, 1 - dist / radius)
      const weight = Math.round(minWeight + t * (maxWeight - minWeight))
      el.style.fontWeight = String(weight)
      el.style.fontVariationSettings = `'wght' ${weight}`
    })
  }

  function handlePointerLeave() {
    charRefs.current.forEach((el) => {
      if (!el) return
      el.style.fontWeight = ''
      el.style.fontVariationSettings = ''
    })
  }

  return (
    <>
      <style href="wefik-weight-text" precedence="default">{css}</style>
      <span
        {...props}
        ref={ref}
        data-slot="weight-text"
        className={cn('wefik-weight-text', className)}
        style={{ '--wefik-wt-dur': `${duration}s`, touchAction: 'pan-y', ...style } as React.CSSProperties}
        onPointerMove={(event) => (props.onPointerMove?.(event), handlePointerMove(event))}
        onPointerLeave={(event) => (props.onPointerLeave?.(event), handlePointerLeave())}
      >
        <span className="sr-only">{text}</span>
        {chars.map((char, i) => (
          <span
            key={i}
            ref={(el) => { charRefs.current[i] = el }}
            className="wefik-weight-char"
            aria-hidden="true"
          >
            {char}
          </span>
        ))}
      </span>
    </>
  )
}

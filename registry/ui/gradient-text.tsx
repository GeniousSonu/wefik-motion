'use client'

import { type ElementType } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-grad-text { background-clip: text; -webkit-background-clip: text; color: transparent; background-size: 200% auto;
  animation: wefik-grad-flow var(--wefik-grad-speed, 4s) linear infinite; }
@keyframes wefik-grad-flow { 0% { background-position: 0% center; } 100% { background-position: 200% center; } }
@media (prefers-reduced-motion: reduce) { .wefik-grad-text { animation: none; background-position: 0% center; } }
`

export type GradientTextProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  text: string
  /** CSS gradient stops, e.g. '#ff6b6b, #feca57, #48dbfb'. Two or more colours. */
  stops?: string
  /** Seconds for one gradient cycle. */
  speed?: number
  /** Angle of the gradient in degrees. */
  angle?: number
  as?: ElementType
}

export function GradientText({
  text,
  stops = '#f97316, #e11d48, #fbbf24, #f97316',
  speed = 4,
  angle = 90,
  as,
  className,
  style,
  ...props
}: GradientTextProps) {
  const Tag = (as ?? 'span') as 'span'
  const gradient = `linear-gradient(${angle}deg, ${stops})`

  return (
    <>
      <style href="wefik-gradient-text" precedence="default">{css}</style>
      <Tag
        {...props}
        data-slot="gradient-text"
        className={cn('wefik-grad-text inline-block', className)}
        style={{ backgroundImage: gradient, '--wefik-grad-speed': `${speed}s`, ...style } as React.CSSProperties}
      >
        {text}
      </Tag>
    </>
  )
}

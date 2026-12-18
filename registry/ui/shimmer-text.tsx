'use client'

import { useEffect, useRef, type ElementType } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-shimmer-style'
const css = `
@keyframes wefik-shimmer { 0% { background-position: 150% 0; } 70%, 100% { background-position: -50% 0; } }
.wefik-shimmer { --base: #a3a3a3; --hi: #171717; color: transparent; -webkit-background-clip: text; background-clip: text;
  background-image: linear-gradient(105deg, var(--base) 38%, var(--hi) 50%, var(--base) 62%); background-size: 200% 100%; background-position: 150% 0;
  animation: wefik-shimmer var(--wefik-shimmer-speed, 2.5s) ease-in-out infinite; }
.dark .wefik-shimmer { --base: #737373; --hi: #ffffff; }
.wefik-shimmer[data-active="false"] { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .wefik-shimmer { animation: none; color: var(--base); background: none; } }
`

export type ShimmerTextProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  text: string
  /** Seconds for the light to cross, including the pause. */
  speed?: number
  /** Colour of the text at rest, as a hex value. Grey when left out. */
  color?: string
  /** Colour of the moving light, as a hex value. Black on light pages and white on dark ones when left out. */
  highlight?: string
  as?: ElementType
}

export function ShimmerText({ text, speed = 2.5, color, highlight, as, className, style, ...props }: ShimmerTextProps) {
  const Tag = (as ?? 'span') as 'span'
  const element = useRef<HTMLSpanElement>(null)
  // The light only runs while the text can be seen.
  const onScreen = useOnScreen(element)
  const vars: Record<string, string> = { '--wefik-shimmer-speed': `${speed}s` }
  if (color) vars['--base'] = color
  if (highlight) vars['--hi'] = highlight

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  return (
    <Tag {...props} ref={element} data-slot="shimmer-text" data-active={onScreen} style={{ ...vars, ...style } as React.CSSProperties} className={cn('wefik-shimmer inline-block', className)}>
      {text}
    </Tag>
  )
}

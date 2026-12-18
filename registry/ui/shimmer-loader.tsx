'use client'

import { useEffect, useRef } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-shimmer-loader-style'
const css = `
@keyframes wefik-shimmer-loader-sweep { 0% { background-position: 150% 0; } 70%, 100% { background-position: -50% 0; } }
@keyframes wefik-shimmer-loader-dot { 0%, 60%, 100% { transform: translateY(0); opacity: 0.35; } 30% { transform: translateY(-0.28em); opacity: 1; } }
.wefik-shimmer-loader { --base: #a3a3a3; --hi: #171717; display: inline-flex; align-items: baseline; white-space: nowrap; line-height: 1.2; }
.dark .wefik-shimmer-loader { --base: #737373; --hi: #ffffff; }
.wefik-shimmer-loader-word { color: transparent; -webkit-background-clip: text; background-clip: text; background-size: 200% 100%; background-position: 150% 0;
  background-image: linear-gradient(105deg, var(--base) 38%, var(--hi) 50%, var(--base) 62%); animation: wefik-shimmer-loader-sweep calc(2.2s / var(--k, 1)) ease-in-out infinite; }
.wefik-shimmer-loader-dot { display: inline-block; color: var(--hi); animation: wefik-shimmer-loader-dot calc(1.2s / var(--k, 1)) ease-in-out infinite; animation-delay: calc(var(--i) * 0.16s / var(--k, 1)); }
.wefik-shimmer-loader[data-active="false"] * { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .wefik-shimmer-loader-word { animation: none; color: var(--base); background: none; } .wefik-shimmer-loader-dot { animation: none; opacity: 0.7; } }
`

export type ShimmerLoaderProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** The word the light runs across. The dots are added after it. */
  text?: string
  /** Font size in pixels. */
  size?: number
  /** Colour of the text at rest, as a hex value. Grey when left out. */
  color?: string
  /** Colour of the moving light and the dots, as a hex value. Black on light pages and white on dark ones when left out. */
  highlight?: string
  /** 1 is the default pace; 2 is twice as fast. */
  speed?: number
  /** How many dots bounce after the word. Use 0 for none. */
  dots?: number
  /** What a screen reader says. Defaults to the text. */
  label?: string
}

export function ShimmerLoader({ text = 'Loading', size = 28, color, highlight, speed = 1, dots = 3, label, className, style, ...props }: ShimmerLoaderProps) {
  const element = useRef<HTMLSpanElement>(null)
  const onScreen = useOnScreen(element)
  const count = Math.max(0, Math.min(6, Math.round(dots)))
  const vars: Record<string, string | number> = { '--k': speed }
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
    <span
      {...props}
      ref={element}
      role="status"
      aria-label={label ?? text}
      data-slot="shimmer-loader"
      data-active={onScreen}
      style={{ fontSize: size, ...vars, ...style } as React.CSSProperties}
      className={cn('wefik-shimmer-loader font-medium tracking-tight', className)}
    >
      <span aria-hidden="true" className="wefik-shimmer-loader-word">
        {text}
      </span>
      {Array.from({ length: count }, (_, index) => (
        <span key={index} aria-hidden="true" className="wefik-shimmer-loader-dot" style={{ '--i': index, marginLeft: index === 0 ? '0.08em' : '0.02em' } as React.CSSProperties}>
          .
        </span>
      ))}
    </span>
  )
}

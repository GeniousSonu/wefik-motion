'use client'

import { useEffect, useRef, type ElementType } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-glitch-style'
// The burst fills the first 12% of each cycle and the rest is calm, so one duration sets how often it glitches.
const css = `
.wefik-glitch { position: relative; display: inline-block; }
.wefik-glitch::before, .wefik-glitch::after { content: attr(data-text); position: absolute; inset: 0; pointer-events: none; opacity: 0; white-space: inherit; }
.wefik-glitch::before { color: var(--wefik-glitch-a, #00e5ff); }
.wefik-glitch::after { color: var(--wefik-glitch-b, #ff2d95); }
.wefik-glitch[data-trigger="loop"]::before, .wefik-glitch[data-trigger="hover"]:hover::before { animation: wefik-glitch-a var(--wefik-glitch-cycle, 3s) steps(1) infinite; }
.wefik-glitch[data-trigger="loop"]::after, .wefik-glitch[data-trigger="hover"]:hover::after { animation: wefik-glitch-b var(--wefik-glitch-cycle, 3s) steps(1) infinite; }
.wefik-glitch[data-trigger="loop"] .wefik-glitch-main, .wefik-glitch[data-trigger="hover"]:hover .wefik-glitch-main { animation: wefik-glitch-main var(--wefik-glitch-cycle, 3s) steps(1) infinite; }
.wefik-glitch[data-trigger="hover"]:hover::before, .wefik-glitch[data-trigger="hover"]:hover::after, .wefik-glitch[data-trigger="hover"]:hover .wefik-glitch-main { animation-duration: 0.9s; }
.wefik-glitch[data-active="false"]::before, .wefik-glitch[data-active="false"]::after, .wefik-glitch[data-active="false"] .wefik-glitch-main { animation-play-state: paused; }
@keyframes wefik-glitch-a {
  0% { opacity: 1; clip-path: inset(10% 0 62% 0); transform: translate(calc(var(--wefik-glitch-d, 3px) * -1), 0); }
  3% { opacity: 1; clip-path: inset(58% 0 12% 0); transform: translate(var(--wefik-glitch-d, 3px), 0); }
  6% { opacity: 1; clip-path: inset(32% 0 38% 0); transform: translate(calc(var(--wefik-glitch-d, 3px) * -1.5), 0); }
  9% { opacity: 1; clip-path: inset(78% 0 4% 0); transform: translate(calc(var(--wefik-glitch-d, 3px) * 1.2), 0); }
  12%, 100% { opacity: 0; clip-path: inset(0 0 0 0); transform: none; }
}
@keyframes wefik-glitch-b {
  0% { opacity: 1; clip-path: inset(64% 0 8% 0); transform: translate(var(--wefik-glitch-d, 3px), 0); }
  3% { opacity: 1; clip-path: inset(6% 0 70% 0); transform: translate(calc(var(--wefik-glitch-d, 3px) * -1.2), 0); }
  6% { opacity: 1; clip-path: inset(44% 0 30% 0); transform: translate(calc(var(--wefik-glitch-d, 3px) * 1.6), 0); }
  9% { opacity: 1; clip-path: inset(20% 0 56% 0); transform: translate(calc(var(--wefik-glitch-d, 3px) * -1), 0); }
  12%, 100% { opacity: 0; clip-path: inset(0 0 0 0); transform: none; }
}
@keyframes wefik-glitch-main { 0%, 6% { transform: translate(calc(var(--wefik-glitch-d, 3px) * 0.3), 0); } 3%, 9% { transform: translate(calc(var(--wefik-glitch-d, 3px) * -0.3), 0); } 12%, 100% { transform: none; } }
@media (prefers-reduced-motion: reduce) { .wefik-glitch::before, .wefik-glitch::after, .wefik-glitch .wefik-glitch-main { animation: none !important; } }
`

export type GlitchTextProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  text: string
  /** Seconds between one burst and the next. */
  interval?: number
  /** How far the colour layers split, in pixels. */
  intensity?: number
  /** Glitch on a loop, or each time the pointer arrives. */
  trigger?: 'loop' | 'hover'
  /** First colour layer, as a hex value. */
  colorA?: string
  /** Second colour layer, as a hex value. */
  colorB?: string
  as?: ElementType
}

export function GlitchText({ text, interval = 3, intensity = 3, trigger = 'loop', colorA = '#00e5ff', colorB = '#ff2d95', as, className, style, ...props }: GlitchTextProps) {
  const Tag = (as ?? 'span') as 'span'
  const element = useRef<HTMLSpanElement>(null)
  const onScreen = useOnScreen(element)

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  return (
    <Tag
      {...props}
      ref={element}
      data-slot="glitch-text"
      data-text={text}
      data-trigger={trigger}
      data-active={onScreen}
      style={{ '--wefik-glitch-cycle': `${interval}s`, '--wefik-glitch-d': `${intensity}px`, '--wefik-glitch-a': colorA, '--wefik-glitch-b': colorB, ...style } as React.CSSProperties}
      className={cn('wefik-glitch', className)}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="wefik-glitch-main relative inline-block">
        {text}
      </span>
    </Tag>
  )
}

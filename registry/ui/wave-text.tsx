'use client'

import { useEffect, useRef, type ElementType } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-wave-style'
const css = `
@keyframes wefik-wave { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(calc(var(--wefik-wave-amp, 0.3em) * -1)); } }
.wefik-wave-letter { display: inline-block; white-space: pre; }
.wefik-wave[data-trigger="loop"] .wefik-wave-letter, .wefik-wave[data-trigger="hover"]:hover .wefik-wave-letter {
  animation: wefik-wave var(--wefik-wave-speed, 1.6s) ease-in-out infinite; animation-delay: calc(var(--i) * var(--wefik-wave-stagger, 0.07s)); }
.wefik-wave[data-active="false"] .wefik-wave-letter { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .wefik-wave .wefik-wave-letter { animation: none !important; } }
`

export type WaveTextProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  text: string
  /** How high the letters rise, in em. */
  amplitude?: number
  /** Seconds one wave takes. */
  speed?: number
  /** Seconds between one letter and the next. */
  stagger?: number
  /** Wave all the time, or only while the pointer is over the text. */
  trigger?: 'loop' | 'hover'
  /** Give each letter its own colour along the rainbow. */
  spectrum?: boolean
  as?: ElementType
}

export function WaveText({ text, amplitude = 0.3, speed = 1.6, stagger = 0.07, trigger = 'loop', spectrum = false, as, className, style, ...props }: WaveTextProps) {
  const Tag = (as ?? 'span') as 'span'
  const element = useRef<HTMLSpanElement>(null)
  const onScreen = useOnScreen(element)
  const words = text.split(/\s+/).filter(Boolean)
  const total = words.reduce((sum, word) => sum + [...word].length, 0)
  let index = 0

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
      data-slot="wave-text"
      data-trigger={trigger}
      data-active={onScreen}
      style={{ '--wefik-wave-amp': `${amplitude}em`, '--wefik-wave-speed': `${speed}s`, '--wefik-wave-stagger': `${stagger}s`, ...style } as React.CSSProperties}
      className={cn('wefik-wave inline-block', className)}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => (
          <span key={wordIndex}>
            {wordIndex > 0 && ' '}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((letter) => {
                const position = index++
                return (
                  <span key={position} className="wefik-wave-letter" style={{ '--i': position, color: spectrum ? `hsl(${Math.round((position / Math.max(1, total)) * 300)} 85% 58%)` : undefined } as React.CSSProperties}>
                    {letter}
                  </span>
                )
              })}
            </span>
          </span>
        ))}
      </span>
    </Tag>
  )
}

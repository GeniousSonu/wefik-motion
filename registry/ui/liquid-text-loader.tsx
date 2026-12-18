'use client'

import { useEffect, useId, useRef } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-liquid-text-style'
const css = `
@keyframes wefik-liquid-rise { from { transform: translateY(128px); } to { transform: translateY(-16px); } }
@keyframes wefik-liquid-slosh { to { transform: translateX(var(--wave)); } }
.wefik-liquid-level { animation: wefik-liquid-rise calc(3.2s / var(--k, 1)) ease-in-out infinite alternate; }
.wefik-liquid-wave { animation: wefik-liquid-slosh calc(1.6s / var(--k, 1)) linear infinite; }
.wefik-liquid[data-active="false"] * { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .wefik-liquid-level, .wefik-liquid-wave { animation: none; } .wefik-liquid-level { transform: translateY(50px); } }
`

/** A sine wave as a closed path: `period` wide, `amplitude` tall, `length` long, with everything below it filled. */
function wavePath(period: number, amplitude: number, length: number): string {
  const quarter = period / 4
  let path = `M0 0 Q${quarter} ${-amplitude} ${quarter * 2} 0`
  for (let x = quarter * 2; x < length; x += quarter * 2) path += ` T${x + quarter * 2} 0`
  return `${path} V160 H0 Z`
}

export type LiquidTextLoaderProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** The word that fills up. */
  text?: string
  /** Font size in pixels. */
  size?: number
  /** Colour of the liquid and the outline, as a hex value. The surrounding text colour when left out. */
  color?: string
  /** 1 is the default pace; 2 is twice as fast. */
  speed?: number
  /** How tall the waves are, from 0 to 1. */
  waves?: number
  /** What a screen reader says. Defaults to the text. */
  label?: string
}

export function LiquidTextLoader({ text = 'Loading', size = 56, color, speed = 1, waves = 0.5, label, className, style, ...props }: LiquidTextLoaderProps) {
  const element = useRef<HTMLSpanElement>(null)
  const onScreen = useOnScreen(element)
  const id = `wefik-liquid-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  // The letters are stretched to this width, so the drawing fits whichever font is in use.
  const width = Math.max(1, [...text].length) * 66
  const period = Math.max(40, width / 3)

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
      data-slot="liquid-text-loader"
      data-active={onScreen}
      style={{ display: 'inline-block', width: (width / 120) * size * 1.2, height: size * 1.2, color, '--k': speed, '--wave': `${-period}px`, ...style } as React.CSSProperties}
      className={cn('wefik-liquid font-extrabold', className)}
    >
      <svg viewBox={`0 0 ${width} 120`} width="100%" height="100%" aria-hidden="true" focusable="false" className="overflow-visible">
        <defs>
          <clipPath id={id}>
            <text x="0" y="96" fontSize="104" fontWeight="800" textLength={width} lengthAdjust="spacingAndGlyphs" fontFamily="inherit">
              {text}
            </text>
          </clipPath>
        </defs>
        <text x="0" y="96" fontSize="104" fontWeight="800" textLength={width} lengthAdjust="spacingAndGlyphs" fontFamily="inherit" fill="none" stroke="currentColor" strokeWidth="2.5" opacity="0.5">
          {text}
        </text>
        <g clipPath={`url(#${id})`}>
          <g className="wefik-liquid-level">
            <path className="wefik-liquid-wave" d={wavePath(period, 3 + waves * 22, width + period * 3)} fill="currentColor" />
          </g>
        </g>
      </svg>
    </span>
  )
}

'use client'

import { useEffect, useRef } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const styleId = 'wefik-focus-pull-style'
const css = `
@keyframes wefik-focus-pull { 0%, 100% { filter: blur(var(--blur, 6px)); opacity: 0.3; } 35%, 55% { filter: blur(0); opacity: 1; } }
@keyframes wefik-focus-frame { 0%, 100% { opacity: 0.35; transform: scale(1.06); } 45% { opacity: 1; transform: scale(1); } }
.wefik-focus { position: relative; display: inline-block; padding: 0.55em 0.9em; line-height: 1; white-space: nowrap; font-weight: 300; }
.wefik-focus-letter { display: inline-block; white-space: pre; animation: wefik-focus-pull calc(2s / var(--k, 1)) ease-in-out infinite; animation-delay: calc(var(--i) * 0.13s / var(--k, 1)); }
.wefik-focus-corner { position: absolute; width: 0.45em; height: 0.45em; border: 0 solid currentColor; animation: wefik-focus-frame calc(2s / var(--k, 1)) ease-in-out infinite; }
.wefik-focus-corner[data-at="tl"] { top: 0; left: 0; border-top-width: 2px; border-left-width: 2px; }
.wefik-focus-corner[data-at="tr"] { top: 0; right: 0; border-top-width: 2px; border-right-width: 2px; }
.wefik-focus-corner[data-at="bl"] { bottom: 0; left: 0; border-bottom-width: 2px; border-left-width: 2px; }
.wefik-focus-corner[data-at="br"] { bottom: 0; right: 0; border-bottom-width: 2px; border-right-width: 2px; }
.wefik-focus[data-active="false"] * { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .wefik-focus-letter, .wefik-focus-corner { animation: none; } }
`

export type FocusPullLoaderProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> & {
  /** The word that comes into focus. */
  text?: string
  /** Font size in pixels. */
  size?: number
  /** Colour of the letters and the frame, as a hex value. The surrounding text colour when left out. */
  color?: string
  /** 1 is the default pace; 2 is twice as fast. */
  speed?: number
  /** How blurry a letter is out of focus, in pixels. */
  blur?: number
  /** Draw the four corner marks of a camera frame. */
  frame?: boolean
  /** What a screen reader says. Defaults to the text. */
  label?: string
}

export function FocusPullLoader({ text = 'Loading', size = 28, color, speed = 1, blur = 4, frame = true, label, className, style, ...props }: FocusPullLoaderProps) {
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
    <span
      {...props}
      ref={element}
      role="status"
      aria-label={label ?? text}
      data-slot="focus-pull-loader"
      data-active={onScreen}
      style={{ fontSize: size, color, '--k': speed, '--blur': `${blur}px`, ...style } as React.CSSProperties}
      className={cn('wefik-focus font-light tracking-[0.16em] uppercase', className)}
    >
      {frame && ['tl', 'tr', 'bl', 'br'].map((corner) => <span key={corner} aria-hidden="true" data-at={corner} className="wefik-focus-corner" />)}
      <span aria-hidden="true" className="whitespace-nowrap">
        {[...text].map((letter, index) => (
          <span key={index} className="wefik-focus-letter" style={{ '--i': index } as React.CSSProperties}>
            {letter}
          </span>
        ))}
      </span>
    </span>
  )
}

'use client'

import { useEffect } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-sheen-button-style'
const css = `
@keyframes wefik-sheen-loop { 0% { transform: translateX(0) skewX(-12deg); } 40%, 100% { transform: translateX(560%) skewX(-12deg); } }
@keyframes wefik-sheen-once { from { transform: translateX(0) skewX(-12deg); } to { transform: translateX(560%) skewX(-12deg); } }
.wefik-sheen-bar { transform: translateX(0) skewX(-12deg); }
.wefik-sheen[data-mode="loop"] .wefik-sheen-bar { animation: wefik-sheen-loop var(--wefik-sheen-speed, 3s) ease-in-out infinite; }
.wefik-sheen[data-mode="hover"]:hover .wefik-sheen-bar { animation: wefik-sheen-once 0.8s ease-out; }
@media (prefers-reduced-motion: reduce) { .wefik-sheen .wefik-sheen-bar { animation: none !important; opacity: 0; } }
`

const sizes = { sm: 'h-9 px-4 text-xs', md: 'h-11 px-6 text-sm', lg: 'h-14 px-8 text-base' }
const shapes = { rounded: 'rounded-xl', pill: 'rounded-full', square: 'rounded-none' }

/** Black or white, whichever reads better on `hex`; undefined when `hex` is not a colour. */
function readableOn(hex: string): string | undefined {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!match) return undefined
  const full = match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join('') : match[1]
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? '#0a0a0a' : '#ffffff'
}

export type SheenButtonProps = React.ComponentProps<'button'> & {
  size?: keyof typeof sizes
  /** Corner style. */
  shape?: keyof typeof shapes
  /** Fill colour, as a hex value. Black on light pages and white on dark ones when left out. */
  color?: string
  /** Sweep the shine across on a loop, or once each time the pointer arrives. */
  mode?: 'loop' | 'hover'
  /** Seconds for one pass of the loop, including the pause. */
  speed?: number
}

export function SheenButton({ size = 'md', shape = 'rounded', color, mode = 'loop', speed = 3, className, style, children, type = 'button', ...props }: SheenButtonProps) {
  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  return (
    <button
      {...props}
      type={type}
      data-slot="sheen-button"
      data-mode={mode}
      style={{ ...(color ? { backgroundColor: color, color: readableOn(color) } : {}), '--wefik-sheen-speed': `${speed}s`, ...style } as React.CSSProperties}
      className={cn(
        'wefik-sheen relative isolate inline-flex items-center justify-center gap-2 overflow-hidden font-medium whitespace-nowrap transition-transform active:scale-[0.97]',
        'bg-neutral-900 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(0,0,0,0.2),0_8px_20px_-8px_rgba(0,0,0,0.45)]',
        'dark:bg-white dark:text-neutral-900 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.3),0_8px_20px_-8px_rgba(0,0,0,0.6)]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-400',
        'disabled:cursor-not-allowed disabled:opacity-50',
        sizes[size],
        shapes[shape],
        className,
      )}
    >
      <span aria-hidden="true" className="wefik-sheen-bar pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent dark:via-black/15" />
      <span className="relative">{children}</span>
    </button>
  )
}

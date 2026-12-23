'use client'

import { cn } from '@/lib/utils'

const css = `
.wefik-letters { display: grid; overflow: clip; line-height: 1.5; }
.wefik-letters > span { grid-area: 1 / 1; display: flex; justify-content: center; white-space: pre; }
.wefik-letters i { font-style: normal; transition: transform var(--letters-time) cubic-bezier(0.65, 0, 0.35, 1); }
.wefik-letters > span:last-child i { transform: translateY(110%); }
.wefik-letter-button:focus-visible .wefik-letters > span:first-child i { transform: translateY(-110%); }
.wefik-letter-button:focus-visible .wefik-letters > span:last-child i { transform: none; }
@media (hover: hover) {
  .wefik-letter-button:hover .wefik-letters > span:first-child i { transform: translateY(-110%); }
  .wefik-letter-button:hover .wefik-letters > span:last-child i { transform: none; }
}
@media (prefers-reduced-motion: reduce) { .wefik-letters i { transition-duration: 0s; transition-delay: 0s !important; } }
`

const sizes = { sm: 'h-9 px-4 text-xs', md: 'h-11 px-6 text-sm', lg: 'h-13 px-8 text-base' }
const themes = {
  solid: 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900',
  outline: 'border border-neutral-300 text-neutral-900 dark:border-neutral-700 dark:text-white',
  ghost: 'text-neutral-900 dark:text-white',
}

export type LetterButtonProps = Omit<React.ComponentProps<'button'>, 'children'> & {
  children: string
  /** What the letters change into. The same words again when left out. It may be longer or shorter. */
  hoverLabel?: string
  /** Milliseconds between one letter and the next. */
  stagger?: number
  /** Milliseconds each letter takes. */
  duration?: number
  /** Which letter goes first. */
  from?: 'start' | 'center' | 'end'
  size?: keyof typeof sizes
  theme?: keyof typeof themes
}

export function LetterButton({ children, hoverLabel, stagger = 22, duration = 380, from = 'start', size = 'md', theme = 'solid', type = 'button', className, style, ...props }: LetterButtonProps) {
  const row = (text: string) => {
    const letters = [...text]
    const place = { start: (index: number) => index, center: (index: number) => Math.abs(index - (letters.length - 1) / 2), end: (index: number) => letters.length - 1 - index }[from]
    return (
      <span>
        {letters.map((letter, index) => (
          <i key={index} style={{ transitionDelay: `${place(index) * stagger}ms` }}>
            {letter}
          </i>
        ))}
      </span>
    )
  }
  return (
    <button {...props} type={type} data-slot="letter-button" className={cn('wefik-letter-button inline-flex items-center justify-center rounded-full font-medium outline-offset-4 disabled:pointer-events-none disabled:opacity-45', sizes[size], themes[theme], className)} style={{ '--letters-time': `${duration}ms`, ...style } as React.CSSProperties}>
      <style href="wefik-letter-button" precedence="default">{css}</style>
      <span className="sr-only">{children}</span>
      {/* Both labels share one cell, which is as wide as the wider of them. */}
      <span aria-hidden="true" className="wefik-letters">
        {row(children)}
        {row(hoverLabel || children)}
      </span>
    </button>
  )
}

'use client'

import { type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

// All effects share one base style; the effect-specific part is a single data-attr selector.
// No JS at all, pure CSS.
const css = `
.wefik-ul-link { display: inline; position: relative; text-decoration: none; color: inherit; }
.wefik-ul-line { position: absolute; left: 0; bottom: -1px; width: 100%; pointer-events: none; }

/* draw: underline draws in left-to-right */
.wefik-ul-link[data-effect="draw"] .wefik-ul-line { height: var(--wefik-ul-h, 1.5px); background: var(--wefik-ul-c, currentColor);
  transform-origin: left; transform: scaleX(0); transition: transform var(--wefik-ul-dur, 0.35s) ease; }
.wefik-ul-link[data-effect="draw"]:is(:hover, :focus-visible) .wefik-ul-line { transform: scaleX(1); }

/* swap: underline slides out left and new one enters from the right */
.wefik-ul-link[data-effect="swap"] .wefik-ul-line { height: var(--wefik-ul-h, 1.5px); background: var(--wefik-ul-c, currentColor);
  transform-origin: right; transform: scaleX(1); transition: transform var(--wefik-ul-dur, 0.35s) ease; }
.wefik-ul-link[data-effect="swap"]:is(:hover, :focus-visible) .wefik-ul-line { transform-origin: left; transform: scaleX(0.0001); }
.wefik-ul-link[data-effect="swap"] .wefik-ul-line2 { height: var(--wefik-ul-h, 1.5px); background: var(--wefik-ul-c2, var(--wefik-ul-c, currentColor));
  transform-origin: left; transform: scaleX(0); transition: transform var(--wefik-ul-dur, 0.35s) ease; }
.wefik-ul-link[data-effect="swap"]:is(:hover, :focus-visible) .wefik-ul-line2 { transform: scaleX(1); }

/* wave: sinusoidal underline that animates on hover */
.wefik-ul-link[data-effect="wave"] { text-decoration: underline; text-decoration-color: transparent; text-decoration-style: wavy; text-underline-offset: 3px;
  transition: text-decoration-color var(--wefik-ul-dur, 0.35s) ease; }
.wefik-ul-link[data-effect="wave"]:is(:hover, :focus-visible) { text-decoration-color: var(--wefik-ul-c, currentColor); }
.wefik-ul-link[data-effect="wave"] .wefik-ul-line { display: none; }

/* highlight: a background colour sweeps over the text */
.wefik-ul-link[data-effect="highlight"] .wefik-ul-line { height: 100%; bottom: 0; background: var(--wefik-ul-c, oklch(85% 0.15 100 / 0.4));
  transform-origin: left; transform: scaleX(0); transition: transform var(--wefik-ul-dur, 0.35s) ease; z-index: -1; }
.wefik-ul-link[data-effect="highlight"]:is(:hover, :focus-visible) .wefik-ul-line { transform: scaleX(1); }

/* strike: a line crosses out the text */
.wefik-ul-link[data-effect="strike"] .wefik-ul-line { height: var(--wefik-ul-h, 1.5px); bottom: auto; top: 50%; transform: translateY(-50%) scaleX(0);
  background: var(--wefik-ul-c, currentColor); transform-origin: left; transition: transform var(--wefik-ul-dur, 0.35s) ease; }
.wefik-ul-link[data-effect="strike"]:is(:hover, :focus-visible) .wefik-ul-line { transform: translateY(-50%) scaleX(1); }

.wefik-ul-link:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .wefik-ul-line, .wefik-ul-line2, .wefik-ul-link[data-effect="wave"] { transition: none; } }
`

type Effect = 'draw' | 'swap' | 'wave' | 'highlight' | 'strike'

export type LinkUnderlineProps = ComponentProps<'a'> & {
  /** Animation style for the underline. */
  effect?: Effect
  /** Colour of the underline or highlight, as any CSS colour. Defaults to currentColor. */
  color?: string
  /** Second colour for the swap effect incoming underline. Defaults to `color`. */
  color2?: string
  /** Thickness of the underline in pixels. */
  thickness?: number
  /** Seconds the transition takes. */
  duration?: number
}

export function LinkUnderline({
  effect = 'draw',
  color,
  color2,
  thickness = 1.5,
  duration = 0.35,
  className,
  style,
  children,
  href = '#',
  ...props
}: LinkUnderlineProps) {
  return (
    <>
      <style href="wefik-link-underline" precedence="default">{css}</style>
      <a
        {...props}
        href={href}
        data-slot="link-underline"
        data-effect={effect}
        className={cn('wefik-ul-link', className)}
        style={{
          '--wefik-ul-c': color || undefined,
          '--wefik-ul-c2': color2 || undefined,
          '--wefik-ul-h': thickness ? `${thickness}px` : undefined,
          '--wefik-ul-dur': `${duration}s`,
          ...style,
        } as React.CSSProperties}
      >
        {children}
        {/* Line elements – the wave effect uses text-decoration instead */}
        {effect !== 'wave' && <span className="wefik-ul-line" aria-hidden="true" />}
        {effect === 'swap' && <span className="wefik-ul-line2" aria-hidden="true" />}
      </a>
    </>
  )
}

'use client'

import { type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

// The arrow slides out of view, then re-enters from behind the text, creating a looping exit-and-return.
const css = `
.wefik-arrow-link { display: inline-flex; align-items: center; gap: 0.3em; font-weight: 500; text-decoration: none; color: inherit; overflow: hidden; position: relative; }
.wefik-arrow-link:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.wefik-arrow-icon { display: inline-flex; align-items: center; overflow: hidden; width: 1em; height: 1em; flex: none; position: relative; }
.wefik-arrow-a, .wefik-arrow-b { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  transition: transform var(--wefik-al-dur, 0.35s) cubic-bezier(0.76, 0, 0.24, 1); }
/* a: original arrow that exits */
.wefik-arrow-a { transform: translate(0, 0); }
/* b: clone that enters from behind */
.wefik-arrow-b { transform: var(--wefik-al-enter-from, translate(-120%, 120%)); }
.wefik-arrow-link:is(:hover, :focus-visible) .wefik-arrow-a { transform: var(--wefik-al-exit-to, translate(120%, -120%)); }
.wefik-arrow-link:is(:hover, :focus-visible) .wefik-arrow-b { transform: translate(0, 0); }
@media (prefers-reduced-motion: reduce) { .wefik-arrow-a, .wefik-arrow-b { transition: none; } }
`

type Direction = 'right' | 'up-right' | 'right-loop'

export type ArrowLinkProps = ComponentProps<'a'> & {
  /** Animation direction: the arrow exits and re-enters. */
  direction?: Direction
  /** Seconds the animation takes. */
  duration?: number
}

function ArrowSvg() {
  return (
    <svg width="1em" height="1em" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  )
}

const directions: Record<Direction, { exitTo: string; enterFrom: string }> = {
  right: { exitTo: 'translate(140%, 0)', enterFrom: 'translate(-140%, 0)' },
  'up-right': { exitTo: 'translate(120%, -120%)', enterFrom: 'translate(-120%, 120%)' },
  'right-loop': { exitTo: 'translate(140%, 0)', enterFrom: 'translate(-140%, 0)' },
}

export function ArrowLink({
  direction = 'up-right',
  duration = 0.35,
  className,
  style,
  children,
  href = '#',
  ...props
}: ArrowLinkProps) {
  const { exitTo, enterFrom } = directions[direction]

  return (
    <>
      <style href="wefik-arrow-link" precedence="default">{css}</style>
      <a
        {...props}
        href={href}
        data-slot="arrow-link"
        className={cn('wefik-arrow-link group', className)}
        style={{
          '--wefik-al-dur': `${duration}s`,
          '--wefik-al-exit-to': exitTo,
          '--wefik-al-enter-from': enterFrom,
          ...style,
        } as React.CSSProperties}
      >
        {children}
        <span className="wefik-arrow-icon">
          <span className="wefik-arrow-a"><ArrowSvg /></span>
          <span className="wefik-arrow-b"><ArrowSvg /></span>
        </span>
      </a>
    </>
  )
}

'use client'

import { useRef } from 'react'
import { cn } from '@/lib/utils'

const sizes = { sm: 'h-9 px-4 text-xs', md: 'h-11 px-6 text-sm', lg: 'h-14 px-8 text-base' }
const radii = { rounded: 12, pill: 9999, square: 0 }

export type SpotlightButtonProps = React.ComponentProps<'button'> & {
  size?: keyof typeof sizes
  /** Corner style. */
  shape?: keyof typeof radii
  /** Colour of the light that follows the pointer, as a hex value. Follows the theme when left out. */
  color?: string
  /** Radius of the light in pixels. */
  radius?: number
}

export function SpotlightButton({ size = 'md', shape = 'rounded', color, radius = 90, className, style, children, type = 'button', onPointerMove, ...props }: SpotlightButtonProps) {
  const button = useRef<HTMLButtonElement>(null)
  const corner = radii[shape]

  // The light follows through two CSS variables, so moving the pointer never re-renders the button.
  const follow = (event: React.PointerEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    button.current?.style.setProperty('--x', `${event.clientX - box.left}px`)
    button.current?.style.setProperty('--y', `${event.clientY - box.top}px`)
    onPointerMove?.(event)
  }
  const light = (share: number) => `radial-gradient(var(--r) circle at var(--x) var(--y), color-mix(in srgb, var(--glow) ${share}%, transparent), transparent 70%)`

  return (
    <button
      {...props}
      ref={button}
      type={type}
      data-slot="spotlight-button"
      onPointerMove={follow}
      style={{ padding: 1, borderRadius: corner, '--r': `${radius}px`, '--x': '50%', '--y': '50%', ...(color ? { '--glow': color } : {}), ...style } as React.CSSProperties}
      className={cn(
        'group/spot relative isolate inline-flex overflow-hidden bg-neutral-300 transition-transform active:scale-[0.97] dark:bg-neutral-800',
        '[--glow:#171717] dark:[--glow:#ffffff]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-400',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      <span aria-hidden="true" className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100" style={{ background: light(100) }} />
      <span
        style={{ borderRadius: Math.max(0, corner - 1) }}
        className={cn('relative z-10 inline-flex flex-1 items-center justify-center gap-2 overflow-hidden bg-white font-medium whitespace-nowrap text-neutral-900 dark:bg-neutral-950 dark:text-white', sizes[size])}
      >
        <span aria-hidden="true" className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100" style={{ background: light(16) }} />
        <span className="relative">{children}</span>
      </span>
    </button>
  )
}

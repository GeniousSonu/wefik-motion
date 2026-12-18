'use client'

import { useEffect } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-orbit-button-style'
const css = `
@keyframes wefik-orbit-spin { to { transform: rotate(360deg); } }
.wefik-orbit-beam { animation: wefik-orbit-spin var(--wefik-orbit-speed, 3s) linear infinite; }
@media (prefers-reduced-motion: reduce) { .wefik-orbit-beam { animation: none; } }
`

const sizes = { sm: 'h-9 px-4 text-xs', md: 'h-11 px-6 text-sm', lg: 'h-14 px-8 text-base' }
const radii = { rounded: 12, pill: 9999, square: 0 }

export type OrbitButtonProps = React.ComponentProps<'button'> & {
  size?: keyof typeof sizes
  /** Corner style. */
  shape?: keyof typeof radii
  /** Head of the light that circles the border, as a hex value. Follows the theme when left out. */
  color?: string
  /** Fading tail of the light, as a hex value. */
  colorTo?: string
  /** Seconds for one lap. */
  speed?: number
  /** Thickness of the border in pixels. */
  border?: number
}

export function OrbitButton({ size = 'md', shape = 'pill', color, colorTo, speed = 3, border = 2, className, style, children, type = 'button', ...props }: OrbitButtonProps) {
  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  const radius = radii[shape]
  const vars: Record<string, string> = { '--wefik-orbit-speed': `${speed}s` }
  if (color) vars['--beam'] = color
  if (colorTo) vars['--beam2'] = colorTo

  return (
    <button
      {...props}
      type={type}
      data-slot="orbit-button"
      style={{ padding: border, borderRadius: radius, ...vars, ...style } as React.CSSProperties}
      className={cn(
        'group/orbit relative isolate inline-flex overflow-hidden bg-neutral-200 transition-transform active:scale-[0.97] dark:bg-neutral-800',
        '[--beam:#171717] [--beam2:#a3a3a3] dark:[--beam:#ffffff] dark:[--beam2:#525252]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-400',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      {/* A square much bigger than the button, spun from its middle: only its edge shows through the border. */}
      <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[200%] -translate-x-1/2 -translate-y-1/2">
        <span className="wefik-orbit-beam block size-full" style={{ background: 'conic-gradient(from 0deg, transparent 0deg 240deg, var(--beam2) 300deg, var(--beam) 360deg)' }} />
      </span>
      <span
        style={{ borderRadius: Math.max(0, radius - border) }}
        className={cn('relative z-10 inline-flex flex-1 items-center justify-center gap-2 bg-white font-medium whitespace-nowrap text-neutral-900 dark:bg-neutral-950 dark:text-white', sizes[size])}
      >
        {children}
      </span>
    </button>
  )
}

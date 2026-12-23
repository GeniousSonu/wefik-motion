'use client'

import { type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-fill-btn { position: relative; isolation: isolate; overflow: hidden; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 0.5em; font-weight: 500; white-space: nowrap; transition: color 0.35s ease, border-color 0.35s ease; }
.wefik-fill-spot { position: absolute; inset: 0; clip-path: circle(0% at var(--wefik-fill-ox, 50%) var(--wefik-fill-oy, 50%)); transition: clip-path 0.45s ease; pointer-events: none; }
.wefik-fill-btn:is(:hover, :focus-visible) .wefik-fill-spot { clip-path: circle(150% at var(--wefik-fill-ox, 50%) var(--wefik-fill-oy, 50%)); }
.wefik-fill-btn:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.wefik-fill-btn:active { opacity: 0.85; }
.wefik-fill-btn:disabled { cursor: not-allowed; opacity: 0.45; pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .wefik-fill-btn, .wefik-fill-spot { transition: none; } }
`

const sizes = {
  sm: 'h-9 px-4 text-xs rounded-lg',
  md: 'h-10 px-5 text-sm rounded-xl',
  lg: 'h-12 px-7 text-base rounded-2xl',
}

const shapes = {
  pill: 'rounded-full',
  rounded: '', // default from sizes
  square: 'rounded-none',
}

export type FillButtonProps = ComponentProps<'button'> & {
  /** Colour that floods in on hover, as any CSS colour. */
  fillColor?: string
  /** Text colour while the fill covers the button. Chosen for contrast when left out. */
  fillTextColor?: string
  size?: keyof typeof sizes
  /** Corner style. `rounded` follows the size's default. */
  shape?: keyof typeof shapes
}

export function FillButton({
  fillColor = '#171717',
  fillTextColor = '#ffffff',
  size = 'md',
  shape = 'rounded',
  className,
  style,
  children,
  type = 'button',
  disabled,
  onPointerEnter,
  onPointerLeave,
  ...props
}: FillButtonProps) {
  const inject = typeof document !== 'undefined' && !document.getElementById('wefik-fill-btn-style')
  if (inject) {
    const el = document.createElement('style')
    el.id = 'wefik-fill-btn-style'
    el.textContent = css
    document.head.appendChild(el)
  }

  const setOrigin = (e: React.PointerEvent<HTMLButtonElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--wefik-fill-ox', `${(((e.clientX - left) / width) * 100).toFixed(1)}%`)
    e.currentTarget.style.setProperty('--wefik-fill-oy', `${(((e.clientY - top) / height) * 100).toFixed(1)}%`)
  }

  return (
    <>
      <style href="wefik-fill-button" precedence="default">{css}</style>
      <button
        {...props}
        type={type}
        disabled={disabled}
        data-slot="fill-button"
        className={cn(
          'wefik-fill-btn border border-neutral-300 bg-transparent text-neutral-900 dark:border-neutral-700 dark:text-neutral-100',
          'hover:text-[var(--wefik-fill-text)] focus-visible:text-[var(--wefik-fill-text)]',
          sizes[size],
          shape !== 'rounded' && shapes[shape],
          className,
        )}
        style={{ '--wefik-fill-text': fillTextColor, ...style } as React.CSSProperties}
        onPointerEnter={(e) => { setOrigin(e); onPointerEnter?.(e) }}
        onPointerLeave={(e) => { setOrigin(e); onPointerLeave?.(e) }}
      >
        <span className="wefik-fill-spot" style={{ background: fillColor }} aria-hidden="true" />
        <span className="relative z-10">{children}</span>
      </button>
    </>
  )
}

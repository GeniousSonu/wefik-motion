'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

// `auto` is a dark key on light pages and a light key on dark ones.
const variants = {
  auto: { face: 'bg-neutral-900 text-white [--e:#000000] dark:bg-neutral-100 dark:text-neutral-900 dark:[--e:#9ca3af]', edge: 'var(--e)' },
  light: { face: 'bg-neutral-100 text-neutral-900', edge: '#a3a3a3' },
  dark: { face: 'bg-neutral-800 text-neutral-50', edge: '#000000' },
}
const shapes = { rounded: 'rounded-xl', pill: 'rounded-full', square: 'rounded-none' }
const weights = { normal: 'font-normal', medium: 'font-medium', semibold: 'font-semibold', bold: 'font-bold' }

/** Black or white, whichever reads better on `hex`; undefined when `hex` is not a colour. */
function readableOn(hex: string): string | undefined {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!match) return undefined
  const full = match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join('') : match[1]
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? '#0a0a0a' : '#ffffff'
}

const sizes = { sm: 'px-4 py-2 text-xs', md: 'px-6 py-3 text-sm', lg: 'px-8 py-4 text-base' }

export type PushButtonProps = React.ComponentProps<'button'> & {
  /** Height of the key's edge in pixels. */
  depth?: number
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  /** Rounded corners, a full pill or sharp corners. */
  shape?: keyof typeof shapes
  /** Colour of the key, as a hex value. Its edge is a darker shade of it. */
  color?: string
  /** Label colour. Chosen for contrast with `color` when left out. */
  textColor?: string
  /** Label weight. */
  weight?: keyof typeof weights
}

export function PushButton({
  depth = 6,
  variant = 'auto',
  size = 'md',
  shape = 'rounded',
  color,
  textColor,
  weight = 'semibold',
  className,
  style,
  disabled,
  type = 'button',
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onPointerLeave,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...props
}: PushButtonProps) {
  const [held, setHeld] = useState(false)
  const pressed = held && !disabled
  const { face, edge: variantEdge } = variants[variant]
  const edge = color ? `color-mix(in srgb, ${color} 55%, black)` : variantEdge
  const isPressKey = (key: string) => key === ' ' || key === 'Enter'

  return (
    <button
      {...props}
      type={type}
      disabled={disabled}
      data-pressed={pressed}
      data-size={size}
      data-shape={shape}
      onPointerDown={(event) => (setHeld(true), onPointerDown?.(event))}
      onPointerUp={(event) => (setHeld(false), onPointerUp?.(event))}
      onPointerCancel={(event) => (setHeld(false), onPointerCancel?.(event))}
      onPointerLeave={(event) => (setHeld(false), onPointerLeave?.(event))}
      onKeyDown={(event) => (isPressKey(event.key) && setHeld(true), onKeyDown?.(event))}
      onKeyUp={(event) => (isPressKey(event.key) && setHeld(false), onKeyUp?.(event))}
      onBlur={(event) => (setHeld(false), onBlur?.(event))}
      style={{
        ...(color ? { backgroundColor: color, color: textColor || readableOn(color) } : textColor ? { color: textColor } : {}),
        boxShadow: `0 ${pressed ? 1 : depth}px 0 ${edge}`,
        transform: `translateY(${pressed ? depth - 1 : 0}px)`,
        ...style,
      }}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2',
        weights[weight],
        shapes[shape],
        sizes[size],
        'transition-[transform,box-shadow] duration-75 motion-reduce:transition-none',
        'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-400',
        'disabled:cursor-not-allowed disabled:opacity-50',
        !color && face,
        className,
      )}
    />
  )
}

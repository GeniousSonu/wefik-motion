'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

const variants = {
  accent: { face: 'bg-[#a3e635] text-[#0a0a0a]', edge: '#3f5c10' },
  dark: { face: 'bg-[#262626] text-[#f5f5f5]', edge: '#000000' },
}

const sizes = { sm: 'px-4 py-2 text-xs', md: 'px-6 py-3 text-sm', lg: 'px-8 py-4 text-base' }

export type PushButtonProps = React.ComponentProps<'button'> & {
  /** Height of the key's edge in pixels. */
  depth?: number
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  /** Square-ish corners or a full pill. */
  shape?: 'rounded' | 'pill'
}

export function PushButton({
  depth = 6,
  variant = 'accent',
  size = 'md',
  shape = 'rounded',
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
  const { face, edge } = variants[variant]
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
        boxShadow: `0 ${pressed ? 1 : depth}px 0 ${edge}`,
        transform: `translateY(${pressed ? depth - 1 : 0}px)`,
        ...style,
      }}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2 font-semibold',
        shape === 'pill' ? 'rounded-full' : 'rounded-xl',
        sizes[size],
        'transition-[transform,box-shadow] duration-75 motion-reduce:transition-none',
        'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#65a30d]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        face,
        className,
      )}
    />
  )
}

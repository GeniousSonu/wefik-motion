'use client'

import { useState } from 'react'
import { GlassSurface, liquidEase, type GlassSurfaceProps } from '@/components/ui/glass-surface'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const sizes = { sm: 'px-4 py-2 text-xs', md: 'px-6 py-3 text-sm', lg: 'px-8 py-4 text-base' }

export type GlassButtonProps = React.ComponentProps<'button'> & {
  /** The glass colours: follow the page's theme, or stay light or dark. */
  theme?: GlassSurfaceProps['theme']
  size?: keyof typeof sizes
  /** Rounded corners or a full pill. */
  shape?: 'rounded' | 'pill'
  /** Bend what is behind the button like a lens, where the browser allows. Off keeps it frosted. */
  refract?: boolean
}

const isPressKey = (key: string) => key === ' ' || key === 'Enter'

/**
 * A button of liquid glass. It swells a little under the pointer, squashes like a drop when pressed and wobbles
 * back when let go. Where the browser allows, it is a lens that bends what is behind it.
 */
export function GlassButton({ theme = 'auto', size = 'md', shape = 'pill', refract = true, className, style, disabled, type = 'button', children, onPointerDown, onPointerUp, onPointerCancel, onPointerEnter, onPointerLeave, onKeyDown, onKeyUp, onBlur, ...props }: GlassButtonProps) {
  const motionSafe = useMotionSafe()
  const [held, setHeld] = useState(false)
  const [over, setOver] = useState(false)
  const pressed = held && !disabled
  const lifted = over && !pressed && !disabled
  const radius = shape === 'pill' ? 9999 : 16

  // Wider and flatter while pressed, slightly larger under the pointer. Pressing is quick; letting go springs back.
  const transform = !motionSafe ? undefined : pressed ? 'scale(1.06, 0.9)' : lifted ? 'scale(1.03)' : 'scale(1)'
  const transition = !motionSafe ? undefined : pressed ? 'transform 140ms cubic-bezier(0.3, 0.7, 0.4, 1)' : `transform 640ms ${liquidEase}`

  return (
    <button
      {...props}
      type={type}
      disabled={disabled}
      data-glass-host=""
      data-pressed={pressed}
      data-size={size}
      data-shape={shape}
      data-motion={motionSafe ? 'on' : 'off'}
      onPointerDown={(event) => (setHeld(true), onPointerDown?.(event))}
      onPointerUp={(event) => (setHeld(false), onPointerUp?.(event))}
      onPointerCancel={(event) => (setHeld(false), onPointerCancel?.(event))}
      onPointerEnter={(event) => (event.pointerType === 'mouse' && setOver(true), onPointerEnter?.(event))}
      onPointerLeave={(event) => (setHeld(false), setOver(false), onPointerLeave?.(event))}
      onKeyDown={(event) => (isPressKey(event.key) && setHeld(true), onKeyDown?.(event))}
      onKeyUp={(event) => (isPressKey(event.key) && setHeld(false), onKeyUp?.(event))}
      onBlur={(event) => (setHeld(false), onBlur?.(event))}
      style={{ transform, transition, borderRadius: radius, ...style }}
      className={cn(
        'group relative inline-block cursor-pointer border-0 bg-transparent p-0 font-medium outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#65a30d] disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      <GlassSurface as="span" refract={refract} frost={5} theme={theme} radius={radius} className={cn('block', sizes[size])}>
        {children}
      </GlassSurface>
      {/* A filter on the button would stop the glass seeing what is behind it, so the press glow is an overlay. */}
      <span
        aria-hidden="true"
        data-slot="press-glow"
        className={cn('pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 group-data-[pressed=true]:opacity-100', motionSafe && 'transition-opacity duration-150')}
        style={{ backgroundImage: 'radial-gradient(ellipse at 50% 100%, rgb(255 255 255 / 0.35), transparent 70%)' }}
      />
    </button>
  )
}

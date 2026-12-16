'use client'

import { useState } from 'react'
import { GlassSurface, type GlassSurfaceProps } from '@/components/ui/glass-surface'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const sizes = { sm: 'px-4 py-2 text-xs', md: 'px-6 py-3 text-sm', lg: 'px-8 py-4 text-base' }

export type GlassButtonProps = React.ComponentProps<'button'> & {
  /** The glass colours: follow the page's theme, or stay light or dark. */
  theme?: GlassSurfaceProps['theme']
  size?: keyof typeof sizes
  /** Rounded corners or a full pill. */
  shape?: 'rounded' | 'pill'
}

const isPressKey = (key: string) => key === ' ' || key === 'Enter'

/** A button of frosted glass that presses in. Plain glass only, so a toolbar of them stays cheap. */
export function GlassButton({ theme = 'auto', size = 'md', shape = 'pill', className, style, disabled, type = 'button', children, onPointerDown, onPointerUp, onPointerCancel, onPointerLeave, onKeyDown, onKeyUp, onBlur, ...props }: GlassButtonProps) {
  const motionSafe = useMotionSafe()
  const [held, setHeld] = useState(false)
  const pressed = held && !disabled

  return (
    <button
      {...props}
      type={type}
      disabled={disabled}
      data-pressed={pressed}
      data-size={size}
      data-shape={shape}
      data-motion={motionSafe ? 'on' : 'off'}
      onPointerDown={(event) => (setHeld(true), onPointerDown?.(event))}
      onPointerUp={(event) => (setHeld(false), onPointerUp?.(event))}
      onPointerCancel={(event) => (setHeld(false), onPointerCancel?.(event))}
      onPointerLeave={(event) => (setHeld(false), onPointerLeave?.(event))}
      onKeyDown={(event) => (isPressKey(event.key) && setHeld(true), onKeyDown?.(event))}
      onKeyUp={(event) => (isPressKey(event.key) && setHeld(false), onKeyUp?.(event))}
      onBlur={(event) => (setHeld(false), onBlur?.(event))}
      style={{ transform: pressed && motionSafe ? 'scale(0.97)' : undefined, borderRadius: shape === 'pill' ? 9999 : 16, ...style }}
      className={cn(
        'group relative inline-block cursor-pointer border-0 bg-transparent p-0 font-medium outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#65a30d] disabled:cursor-not-allowed disabled:opacity-50',
        motionSafe && 'transition-transform duration-100',
        className,
      )}
    >
      <GlassSurface as="span" theme={theme} radius={shape === 'pill' ? 9999 : 16} className={cn('block', sizes[size])}>
        {children}
      </GlassSurface>
      {/* A filter on the button would stop the glass seeing what is behind it, so the press glow is an overlay. */}
      <span aria-hidden="true" data-slot="press-glow" className={cn('pointer-events-none absolute inset-0 rounded-[inherit] bg-white opacity-0 group-data-[pressed=true]:opacity-20', motionSafe && 'transition-opacity duration-100')} />
    </button>
  )
}

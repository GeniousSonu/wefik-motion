'use client'

import { useState } from 'react'
import { GlassSurface, type GlassSurfaceProps } from '@/components/ui/glass-surface'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

export type GlassSwitchProps = Omit<React.ComponentProps<'input'>, 'type' | 'size'> & {
  /** The glass colours: follow the page's theme, or stay light or dark. */
  theme?: GlassSurfaceProps['theme']
}

const knobRing = 'has-focus-visible:[&_[data-knob]]:outline-2 has-focus-visible:[&_[data-knob]]:outline-offset-2 has-focus-visible:[&_[data-knob]]:outline-[#65a30d]'

/** An on/off switch whose knob is a lens of glass. It is a native checkbox underneath, so keys and forms just work. */
export function GlassSwitch({ theme = 'auto', className, checked, defaultChecked, onChange, disabled, onPointerDown, onPointerUp, onPointerCancel, onBlur, ...props }: GlassSwitchProps) {
  const motionSafe = useMotionSafe()
  const [own, setOwn] = useState(!!defaultChecked)
  const [pressed, setPressed] = useState(false)
  const on = checked === undefined ? own : checked
  const stretch = pressed && motionSafe && !disabled

  return (
    <span
      data-slot="glass-switch"
      data-pressed={pressed}
      data-checked={on}
      data-disabled={disabled ? '' : undefined}
      data-motion={motionSafe ? 'on' : 'off'}
      className={cn('relative inline-block h-11 w-16 touch-none select-none align-middle', disabled && 'opacity-50', knobRing, className)}
    >
      <input
        {...props}
        type="checkbox"
        role="switch"
        checked={checked}
        defaultChecked={checked === undefined ? defaultChecked : undefined}
        disabled={disabled}
        onChange={(event) => (setOwn(event.currentTarget.checked), onChange?.(event))}
        onPointerDown={(event) => (setPressed(true), onPointerDown?.(event))}
        onPointerUp={(event) => (setPressed(false), onPointerUp?.(event))}
        onPointerCancel={(event) => (setPressed(false), onPointerCancel?.(event))}
        onBlur={(event) => (setPressed(false), onBlur?.(event))}
        className="absolute inset-0 m-0 h-full w-full cursor-pointer appearance-none opacity-0 disabled:cursor-not-allowed"
      />
      <GlassSurface theme={theme} radius={999} className="pointer-events-none absolute inset-x-0 top-1/2 h-8 -translate-y-1/2 overflow-hidden">
        <span className={cn('absolute inset-0 rounded-full bg-[#65a30d] opacity-0', motionSafe && 'transition-opacity duration-200', on && 'opacity-70')} />
      </GlassSurface>
      <GlassSurface
        data-knob=""
        refract
        theme={theme}
        radius={999}
        className={cn('pointer-events-none absolute left-1 top-1/2 h-7 w-9', motionSafe && 'transition-transform duration-200')}
        style={{ transform: `translate(${on ? 20 : 0}px, -50%) scale(${stretch ? 1.12 : 1})` }}
      />
    </span>
  )
}

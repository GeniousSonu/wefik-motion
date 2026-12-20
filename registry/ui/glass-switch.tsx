'use client'

import { useEffect, useRef, useState } from 'react'
import { GlassSurface, liquidEase, type GlassSurfaceProps } from '@/components/ui/glass-surface'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

export type GlassSwitchProps = Omit<React.ComponentProps<'input'>, 'type' | 'size'> & {
  /** The glass colours: follow the page's theme, or stay light or dark. */
  theme?: GlassSurfaceProps['theme']
}

/** How long the knob takes to cross, in milliseconds. */
const TRAVEL_MS = 280
/** How far the knob moves between off and on, in pixels. */
const TRAVEL_PX = 60

const knobRing = 'has-focus-visible:[&_[data-knob]]:outline-2 has-focus-visible:[&_[data-knob]]:outline-offset-2 has-focus-visible:[&_[data-knob]]:outline-white'

/**
 * An on/off switch with a green rail and a knob that is a lens of glass. Pressed, the knob swells; crossing, it
 * stretches out like a drop and wobbles as it lands. It is a native checkbox underneath, so keys and forms just work.
 */
export function GlassSwitch({ theme = 'auto', className, checked, defaultChecked, onChange, disabled, onPointerDown, onPointerUp, onPointerCancel, onBlur, ...props }: GlassSwitchProps) {
  const motionSafe = useMotionSafe()
  const [own, setOwn] = useState(!!defaultChecked)
  const [pressed, setPressed] = useState(false)
  const [traveling, setTraveling] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const on = checked === undefined ? own : checked
  const stretch = (pressed || traveling) && motionSafe && !disabled

  useEffect(() => () => clearTimeout(timer.current), [])

  const changed = (event: React.ChangeEvent<HTMLInputElement>) => {
    setOwn(event.currentTarget.checked)
    if (motionSafe) {
      setTraveling(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setTraveling(false), TRAVEL_MS)
    }
    onChange?.(event)
  }

  return (
    <span
      data-slot="glass-switch"
      data-glass-host=""
      data-pressed={pressed}
      data-traveling={traveling && motionSafe}
      data-checked={on}
      data-disabled={disabled ? '' : undefined}
      data-motion={motionSafe ? 'on' : 'off'}
      className={cn('relative inline-block h-17 w-32 touch-none select-none align-middle', disabled && 'opacity-50', knobRing, className)}
    >
      <input
        {...props}
        type="checkbox"
        role="switch"
        checked={checked}
        defaultChecked={checked === undefined ? defaultChecked : undefined}
        disabled={disabled}
        onChange={changed}
        onPointerDown={(event) => (setPressed(true), onPointerDown?.(event))}
        onPointerUp={(event) => (setPressed(false), onPointerUp?.(event))}
        onPointerCancel={(event) => (setPressed(false), onPointerCancel?.(event))}
        onBlur={(event) => (setPressed(false), onBlur?.(event))}
        className="absolute inset-0 m-0 h-full w-full cursor-pointer appearance-none opacity-0 disabled:cursor-not-allowed"
      />
      <span
        data-slot="rail"
        aria-hidden="true"
        className={cn('pointer-events-none absolute inset-x-[3px] top-3 h-11 rounded-full shadow-[inset_0_2px_4px_rgb(0_0_0/0.28),inset_0_0_0_1px_rgb(0_0_0/0.08),0_1px_0_rgb(255_255_255/0.45)]', motionSafe && 'transition-colors duration-200', on ? 'bg-[#30ba72]' : 'bg-[#e7e7e7]')}
      />
      <GlassSurface
        data-knob=""
        refract
        theme={theme}
        radius={17}
        className="pointer-events-none absolute top-1/2 left-2 h-[34px] w-[52px]"
        style={{
          // A close shadow and a soft far one. Pressed, the knob lifts: the shadow spreads and drops.
          boxShadow: stretch
            ? '0 10px 18px rgb(0 0 0 / 0.3), 0 3px 6px rgb(0 0 0 / 0.22)'
            : '0 4px 8px rgb(0 0 0 / 0.26), 0 1px 2px rgb(0 0 0 / 0.3)',
          // Long and low while it crosses, a drop in flight; once it lands it springs back to round.
          transform: `translate(${on ? TRAVEL_PX : 0}px, -50%) scale(${stretch ? (traveling ? 1.45 : 1.25) : 1}, ${stretch ? (traveling ? 1.15 : 1.35) : 1})`,
          transition: motionSafe
            ? stretch
              ? `transform ${TRAVEL_MS}ms cubic-bezier(0.5, 0, 0.3, 1), box-shadow ${TRAVEL_MS}ms ease-in-out`
              : `transform 620ms ${liquidEase}, box-shadow ${TRAVEL_MS}ms ease-in-out`
            : undefined,
        }}
      />
    </span>
  )
}

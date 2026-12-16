'use client'

import { useState } from 'react'
import { GlassSurface, type GlassSurfaceProps } from '@/components/ui/glass-surface'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

/** Where the thumb sits, 0 to 100. Bad or empty ranges give 0, never NaN. */
export function fillPercent(value: number, min: number, max: number): number {
  if (!Number.isFinite(value + min + max) || max <= min) return 0
  return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))
}

export type GlassSliderProps = Omit<React.ComponentProps<'input'>, 'type' | 'size'> & {
  /** The glass colours: follow the page's theme, or stay light or dark. */
  theme?: GlassSurfaceProps['theme']
}

const thumbRing = 'has-focus-visible:[&_[data-thumb]]:outline-2 has-focus-visible:[&_[data-thumb]]:outline-offset-2 has-focus-visible:[&_[data-thumb]]:outline-[#65a30d]'
// The hidden native thumb is as wide as ours, so the pointer lines up with the glass thumb.
const nativeThumb = '[&::-webkit-slider-thumb]:size-7 [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:size-7 [&::-moz-range-thumb]:border-0'

/** A range input whose thumb is a lens of glass. Keyboard, touch and forms come from the native input underneath. */
export function GlassSlider({ theme = 'auto', className, min = 0, max = 100, value, defaultValue, onChange, disabled, onPointerDown, onPointerUp, onPointerCancel, onBlur, ...props }: GlassSliderProps) {
  const motionSafe = useMotionSafe()
  const [own, setOwn] = useState(() => (defaultValue === undefined ? (Number(min) + Number(max)) / 2 : Number(defaultValue)))
  const [pressed, setPressed] = useState(false)
  const current = value === undefined ? own : Number(value)
  const percent = fillPercent(current, Number(min), Number(max))
  const lift = pressed && motionSafe && !disabled

  return (
    <div
      data-slot="glass-slider"
      data-pressed={pressed}
      data-disabled={disabled ? '' : undefined}
      data-motion={motionSafe ? 'on' : 'off'}
      style={{ '--glass-fill': `${percent}%` } as React.CSSProperties}
      className={cn('relative h-11 w-full min-w-40 touch-none select-none', disabled && 'opacity-50', thumbRing, className)}
    >
      <input
        {...props}
        type="range"
        min={min}
        max={max}
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        disabled={disabled}
        onChange={(event) => (setOwn(Number(event.currentTarget.value)), onChange?.(event))}
        onPointerDown={(event) => (setPressed(true), onPointerDown?.(event))}
        onPointerUp={(event) => (setPressed(false), onPointerUp?.(event))}
        onPointerCancel={(event) => (setPressed(false), onPointerCancel?.(event))}
        onBlur={(event) => (setPressed(false), onBlur?.(event))}
        className={cn('absolute inset-0 m-0 h-full w-full cursor-pointer appearance-none bg-transparent opacity-0 disabled:cursor-not-allowed', nativeThumb)}
      />
      <GlassSurface theme={theme} radius={999} className="pointer-events-none absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden">
        <span className="absolute inset-y-0 left-0 rounded-full bg-current opacity-50" style={{ width: 'var(--glass-fill)' }} />
      </GlassSurface>
      <div className="pointer-events-none absolute inset-y-0 left-3.5 right-3.5">
        <GlassSurface
          data-thumb=""
          refract
          theme={theme}
          radius={14}
          className={cn('absolute top-1/2 size-7', motionSafe && 'transition-transform duration-150')}
          style={{ left: 'var(--glass-fill)', transform: `translate(-50%, -50%) scale(${lift ? 1.25 : 1})` }}
        />
      </div>
    </div>
  )
}

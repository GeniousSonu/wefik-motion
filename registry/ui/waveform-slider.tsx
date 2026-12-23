'use client'

import { useMemo, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useRange, type RangeProps } from '@/hooks/wefik/use-range'
import { colorVars, seededNoise, type RangeColors } from '@/lib/wefik/range'
import { cn } from '@/lib/utils'

/** The height of each bar, 0.2 to 1: the same every time for a given count and seed. */
export function barHeights(bars: number, seed = 7): number[] {
  return seededNoise(bars, seed).map((noise, index) => 0.2 + 0.8 * (0.55 * noise + 0.45 * Math.abs(Math.sin(index * 0.37 + seed))))
}

export type WaveformSliderProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  RangeProps &
  RangeColors & {
    /** How many bars the wave has. */
    bars?: number
    /** Changes the shape of the wave. */
    seed?: number
    /** The height of the whole wave, in pixels. */
    height?: number
    /** The space between bars, in pixels. */
    gap?: number
    /** How round the bars are: 0 is square, 100 is a pill. */
    roundness?: number
    /** How short the quietest bar is, as a percentage of the tallest. */
    minHeight?: number
    /** How the bars line up: on the middle, the bottom or the top. */
    align?: 'center' | 'bottom' | 'top'
    /** How much the bars near the pointer lift, as a percentage. 0 for none. */
    lift?: number
    /** How many bars the lift reaches. */
    liftReach?: number
    /** Show a thin line at the playing position. */
    showPlayhead?: boolean
    /** Tint the bars between the playing position and the pointer, to preview a jump. */
    previewJump?: boolean
  }

/** A waveform you scrub, like an audio player. Played bars take the accent colour and the bars near your pointer lift. */
export function WaveformSlider({
  min,
  max,
  step,
  value,
  defaultValue,
  onValueChange,
  disabled,
  name,
  stiffness,
  damping,
  bars = 56,
  seed = 7,
  height = 64,
  gap = 3,
  roundness = 100,
  minHeight = 20,
  align = 'center',
  lift = 40,
  liftReach = 4,
  showPlayhead = false,
  previewJump = false,
  accent,
  trackColor,
  thumbColor,
  className,
  style,
  ...props
}: WaveformSliderProps) {
  const motionSafe = useMotionSafe()
  const range = useRange({ min, max, step, value, defaultValue, onValueChange, disabled, stiffness, damping })
  const count = Math.max(8, Math.min(240, Math.floor(bars)))
  const floor = Math.max(0, Math.min(90, minHeight)) / 100
  const heights = useMemo(() => barHeights(count, seed).map((h) => floor + (1 - floor) * ((h - 0.2) / 0.8)), [count, seed, floor])
  const row = useRef<HTMLDivElement>(null)
  const reach = Math.max(1, liftReach) / count

  // Written straight onto the bars: lifting the ones near the pointer should cost no render.
  const hover = (clientX: number | null) => {
    const box = row.current?.getBoundingClientRect()
    const x = clientX === null || !box || !box.width ? null : (clientX - box.left) / box.width
    row.current?.childNodes.forEach((bar, index) => {
      const el = bar as HTMLElement
      const away = x === null ? Infinity : ((index + 0.5) / count - x) / reach
      const near = Math.exp(-(away * away))
      el.style.transform = lift > 0 && near > 0.01 ? `scaleY(${(1 + (lift / 100) * near).toFixed(3)})` : ''
      const between = previewJump && x !== null && (index + 0.5) / count > Math.min(x, range.fraction) && (index + 0.5) / count <= Math.max(x, range.fraction)
      el.style.opacity = between ? '0.6' : ''
    })
  }
  const radius = `${(Math.max(0, Math.min(100, roundness)) / 100) * 9999}px`

  return (
    <div
      {...props}
      {...range.trackProps}
      {...range.thumbProps}
      data-slot="waveform-slider"
      onPointerMove={(event) => {
        props.onPointerMove?.(event)
        range.trackProps.onPointerMove(event)
        if (motionSafe && !disabled) hover(event.clientX)
      }}
      onPointerLeave={(event) => (hover(null), props.onPointerLeave?.(event))}
      style={{ ...range.trackProps.style, ...colorVars({ accent, trackColor, thumbColor }), ...style, height }}
      className={cn(
        'relative flex w-full min-w-48 select-none rounded-lg px-1 outline-none [--a:#65a30d] focus-visible:ring-2 focus-visible:ring-[var(--a)] dark:[--a:#a3e635]',
        align === 'center' ? 'items-center' : align === 'bottom' ? 'items-end' : 'items-start',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        className,
      )}
    >
      {name && <input type="hidden" name={name} value={range.value} />}
      <div ref={row} aria-hidden="true" style={{ gap }} className={cn('flex h-full w-full', align === 'center' ? 'items-center' : align === 'bottom' ? 'items-end' : 'items-start')}>
        {heights.map((barHeight, index) => (
          <span
            key={index}
            style={{ height: `${barHeight * 100}%`, borderRadius: radius, transformOrigin: align === 'center' ? 'center' : align === 'bottom' ? 'bottom' : 'top' }}
            className={cn('flex-1 transition-[background-color,transform,opacity] duration-100 motion-reduce:transition-none', (index + 0.5) / count <= range.fraction ? 'bg-[var(--a)]' : 'bg-[var(--t,#d4d4d8)] dark:bg-[var(--t,#3f3f46)]')}
          />
        ))}
      </div>
      {showPlayhead && <span aria-hidden="true" style={{ left: `calc(4px + (100% - 8px) * ${range.fraction})`, ...(thumbColor ? { backgroundColor: thumbColor } : null) }} className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-zinc-900 dark:bg-white" />}
    </div>
  )
}

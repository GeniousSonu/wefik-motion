'use client'

import { motion, useSpring, useTransform } from 'motion/react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useRange, type RangeProps } from '@/hooks/wefik/use-range'
import { clamp, colorVars, formatValue, type RangeColors } from '@/lib/wefik/range'
import { cn } from '@/lib/utils'

export type ElasticSliderProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  RangeProps &
  RangeColors & {
    /** The room the line has to bend in, in pixels. */
    height?: number
    /** The line's thickness, in pixels. */
    thickness?: number
    /** The most the line can bend toward the pointer, in pixels. */
    reach?: number
    /** How wide the bend is, from a sharp point to a long swell. */
    spread?: number
    /** How stiff the rubber band is. Higher snaps back harder. */
    elasticity?: number
    /** How quickly the wobble dies down. Lower wobbles longer. */
    bounce?: number
    /** The handle's size, in pixels. */
    thumbSize?: number
    /** Draw the empty part of the line as dots. */
    dotted?: boolean
    /** A bubble with the number above the handle. */
    showValue?: boolean
    /** Keep the bubble up, instead of only while you hold the handle. */
    alwaysShowValue?: boolean
    /** Shown after the number. */
    unit?: string
    /** Shown before the number. */
    prefix?: string
    /** How many digits follow the decimal point. */
    decimals?: number
    /** A soft light around the filled line, in pixels. 0 for none. */
    glow?: number
  }

/** A slider whose line is a rubber band. Drag up or down as you slide and the line stretches toward the pointer; let go and it snaps back with a wobble. */
export function ElasticSlider({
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
  height = 48,
  thickness = 4,
  reach = 22,
  spread = 16,
  elasticity = 320,
  bounce = 9,
  thumbSize = 20,
  dotted = false,
  showValue = false,
  alwaysShowValue = false,
  unit = '',
  prefix = '',
  decimals = 0,
  glow = 0,
  accent,
  trackColor,
  thumbColor,
  className,
  style,
  'aria-label': label = 'Value',
  'aria-labelledby': labelledBy,
  ...props
}: ElasticSliderProps) {
  const motionSafe = useMotionSafe()
  const range = useRange({ min, max, step, value, defaultValue, onValueChange, disabled, stiffness, damping })
  const mid = height / 2
  const bend = useSpring(0, { stiffness: elasticity, damping: bounce })
  const bump = (x: number, centre: number) => Math.exp(-(((x - centre) / Math.max(2, spread)) ** 2))
  // The line from the left end up to `until`, bent toward `lean` around `centre`. All in canvas units.
  const curve = (lean: number, centre: number, until: number) => {
    const points: string[] = []
    for (let x = 0; x < until; x += 2) points.push(`${x.toFixed(1)} ${(mid + lean * bump(x, centre)).toFixed(2)}`)
    points.push(`${until.toFixed(1)} ${(mid + lean * bump(until, centre)).toFixed(2)}`)
    return 'M' + points.join('L')
  }
  const base = useTransform([bend, range.position], ([b, p]: number[]) => curve(b, p * 100, 100))
  const filled = useTransform([bend, range.position], ([b, p]: number[]) => curve(b, p * 100, p * 100))
  const left = useTransform(range.position, (p) => `${p * 100}%`)
  const top = useTransform(bend, (b) => mid + b)

  const pull = (event: React.PointerEvent<HTMLElement>) => {
    if (!motionSafe || reach <= 0) return
    const box = event.currentTarget.getBoundingClientRect()
    bend.set(clamp((event.clientY - (box.top + box.height / 2)) * 0.7, -reach, reach))
  }
  const text = formatValue(range.value, { decimals, unit, prefix })
  const dash = dotted ? { strokeDasharray: `0.1 ${thickness * 2.2}` } : undefined

  return (
    <div {...props} data-slot="elastic-slider" style={{ ...colorVars({ accent, trackColor, thumbColor }), ...style }} className={cn('group/elastic w-full min-w-48 select-none px-3 [--a:#65a30d] dark:[--a:#a3e635]', disabled && 'opacity-50', className)}>
      {name && <input type="hidden" name={name} value={range.value} />}
      <div
        {...range.trackProps}
        onPointerDown={(event) => (range.trackProps.onPointerDown(event), pull(event))}
        onPointerMove={(event) => (range.trackProps.onPointerMove(event), range.dragging && pull(event))}
        onPointerUp={() => (range.trackProps.onPointerUp(), bend.set(0))}
        onPointerCancel={() => (range.trackProps.onPointerCancel(), bend.set(0))}
        onLostPointerCapture={() => (range.trackProps.onLostPointerCapture(), bend.set(0))}
        style={{ ...range.trackProps.style, touchAction: 'none', height }}
        className={cn('relative w-full', disabled ? 'cursor-not-allowed' : 'cursor-pointer')}
      >
        <svg aria-hidden="true" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <motion.path d={base} fill="none" strokeWidth={thickness} strokeLinecap="round" vectorEffect="non-scaling-stroke" style={dash} className="stroke-[var(--t,#d4d4d8)] dark:stroke-[var(--t,#3f3f46)]" />
          <motion.path
            d={filled}
            fill="none"
            strokeWidth={thickness}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            style={{ filter: glow ? `drop-shadow(0 0 ${glow / 2}px var(--a))` : undefined }}
            className="stroke-[var(--a)]"
          />
        </svg>
        <motion.div
          {...range.thumbProps}
          aria-label={labelledBy ? undefined : label}
          aria-labelledby={labelledBy}
          style={{ left, top, x: '-50%', y: '-50%', width: thumbSize, height: thumbSize }}
          className="group/thumb absolute rounded-full bg-[var(--k,#fff)] shadow-[0_1px_4px_rgba(0,0,0,0.4)] outline-none ring-2 ring-[var(--a)] focus-visible:ring-4 data-[dragging]:scale-110"
        >
          {showValue && (
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md bg-zinc-900 px-2 py-1 font-mono text-xs tabular-nums text-white transition-opacity duration-100 dark:bg-white dark:text-zinc-900',
                alwaysShowValue ? 'opacity-100' : 'opacity-0 group-focus-visible/thumb:opacity-100 group-data-[dragging]/thumb:opacity-100',
              )}
            >
              {text}
            </span>
          )}
        </motion.div>
      </div>
    </div>
  )
}

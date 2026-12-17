'use client'

import { motion, useSpring, useTransform } from 'motion/react'
import { useId } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useRange, type RangeProps } from '@/hooks/wefik/use-range'
import { colorVars, formatValue, type RangeColors } from '@/lib/wefik/range'
import { cn } from '@/lib/utils'

export type LiquidSliderProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  RangeProps &
  RangeColors & {
    /** The track's height, in pixels. */
    height?: number
    /** How round the track is: 0 is square, 100 is a full pill. */
    roundness?: number
    /** How much the blob melts into the fill. 0 keeps the edge sharp. */
    gooeyness?: number
    /** How stiff the blob's spring is. Lower trails further behind the pointer. */
    blobStiffness?: number
    /** How quickly the blob settles. Lower wobbles longer. */
    blobDamping?: number
    /** The little dot on the fill's edge. */
    showDot?: boolean
    /** The dot's size, in pixels. */
    dotSize?: number
    /** Write the number on the track. */
    showValue?: boolean
    /** Where the number sits: on the track, or above it. */
    valuePlacement?: 'inside' | 'above'
    /** Shown after the number. */
    unit?: string
    /** Shown before the number. */
    prefix?: string
    /** How many digits follow the decimal point. */
    decimals?: number
    /** A soft light around the fill, in pixels. 0 for none. */
    glow?: number
  }

/** A slider filled with liquid. The edge of the fill is a blob that trails the pointer on a loose spring, so fast moves stretch it and a stop makes it wobble. */
export function LiquidSlider({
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
  roundness = 100,
  gooeyness = 7,
  blobStiffness = 240,
  blobDamping = 11,
  showDot = true,
  dotSize = 12,
  showValue = false,
  valuePlacement = 'inside',
  unit = '',
  prefix = '',
  decimals = 0,
  glow = 0,
  accent,
  trackColor,
  thumbColor,
  className,
  style,
  ...props
}: LiquidSliderProps) {
  const motionSafe = useMotionSafe()
  const goo = useId().replace(/[^\w-]/g, '')
  const range = useRange({ min, max, step, value, defaultValue, onValueChange, disabled, stiffness, damping })
  const blob = useSpring(range.position, { stiffness: blobStiffness, damping: blobDamping })
  const lead = motionSafe ? blob : range.position
  const half = height / 2
  const radius = (half * Math.max(0, Math.min(100, roundness))) / 100
  const fill = useTransform(range.position, (p) => `calc(${half}px + (100% - ${half * 2}px) * ${p})`)
  const blobLeft = useTransform(lead, (p) => `calc((100% - ${half * 2}px) * ${p})`)
  const dot = useTransform(range.position, (p) => `calc(${half - dotSize / 2}px + (100% - ${half * 2}px) * ${p})`)
  const text = formatValue(range.value, { decimals, unit, prefix })

  return (
    <div className={cn('w-full min-w-48', valuePlacement === 'above' && showValue && 'space-y-1.5')} style={{ ...colorVars({ accent, trackColor, thumbColor }) }}>
      {showValue && valuePlacement === 'above' && (
        <div aria-hidden="true" className="text-right font-mono text-xs font-medium tabular-nums text-zinc-600 dark:text-zinc-300">
          {text}
        </div>
      )}
      <div
        {...props}
        {...range.trackProps}
        {...range.thumbProps}
        data-slot="liquid-slider"
        style={{ ...range.trackProps.style, ...style, height, borderRadius: radius, boxShadow: glow ? `0 0 ${glow}px color-mix(in srgb, var(--a) 55%, transparent)` : undefined }}
        className={cn(
          'relative w-full select-none overflow-hidden bg-[var(--t,#e4e4e7)] outline-none ring-1 ring-inset ring-black/10 [--a:#84cc16] focus-visible:ring-2 focus-visible:ring-[var(--a)] dark:bg-[var(--t,#27272a)] dark:ring-white/10 dark:[--a:#a3e635]',
          disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
          className,
        )}
      >
        {name && <input type="hidden" name={name} value={range.value} />}
        <svg aria-hidden="true" width="0" height="0" className="absolute">
          <defs>
            {/* Blur, then cut hard on the alpha: shapes that come close melt into one. */}
            <filter id={goo}>
              <feGaussianBlur in="SourceGraphic" stdDeviation={gooeyness} result="blur" />
              <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
            </filter>
          </defs>
        </svg>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ filter: motionSafe && gooeyness > 0 ? `url(#${goo})` : undefined }}>
          <motion.div style={{ width: fill, borderTopLeftRadius: radius, borderBottomLeftRadius: radius }} className="absolute inset-y-0 left-0 bg-[var(--a)]" />
          <motion.div style={{ left: blobLeft, width: height, height }} className="absolute top-0 rounded-full bg-[var(--a)]" />
        </div>
        {showValue && valuePlacement === 'inside' && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center">
            <span className="rounded-full bg-black/70 px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-white">{text}</span>
          </span>
        )}
        {showDot && <motion.span aria-hidden="true" style={{ left: dot, width: dotSize, height: dotSize }} className="pointer-events-none absolute top-1/2 -translate-y-1/2 rounded-full bg-[var(--k,#fff)] shadow-[0_1px_3px_rgba(0,0,0,0.35)]" />}
      </div>
    </div>
  )
}

'use client'

import { motion, useTransform } from 'motion/react'
import { useRange, type RangeProps } from '@/hooks/wefik/use-range'
import { formatValue, type RangeColors } from '@/lib/wefik/range'
import { cn } from '@/lib/utils'

export type LevelSliderProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  RangeProps &
  Pick<RangeColors, 'trackColor' | 'thumbColor'> & {
    /** How many lights the meter has. */
    segments?: number
    /** The meter's width, in pixels. */
    width?: number
    /** The meter's height, in pixels. */
    height?: number
    /** The space between lights, in pixels. */
    gap?: number
    /** How round each light is, in pixels. */
    segmentRadius?: number
    /** How round the meter's body is, in pixels. */
    radius?: number
    /** The colour of the lowest light. The rest blend toward the top colour. */
    lowColor?: string
    /** The colour of the highest light. */
    highColor?: string
    /** A soft light around each lit segment, in pixels. 0 for none. */
    glow?: number
    /** The bar across the meter you drag. */
    showHandle?: boolean
    /** The bubble that reads the level. */
    showValue?: boolean
    /** Which side the bubble sits on. */
    valueSide?: 'right' | 'left'
    /** Shown after the number. */
    unit?: string
    /** Shown before the number. */
    prefix?: string
    /** How many digits follow the decimal point. */
    decimals?: number
  }

/** A tall level meter you drag up and down. Lights fill from the bottom and blend from one colour to another, and a bubble beside the handle reads the level. */
export function LevelSlider({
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
  segments = 24,
  width = 56,
  height = 256,
  gap = 4,
  segmentRadius = 3,
  radius = 16,
  lowColor = '#84cc16',
  highColor = '#ea580c',
  glow = 8,
  showHandle = true,
  showValue = true,
  valueSide = 'right',
  unit = '',
  prefix = '',
  decimals = 0,
  trackColor,
  thumbColor,
  className,
  style,
  ...props
}: LevelSliderProps) {
  const range = useRange({ min, max, step, value, defaultValue, onValueChange, disabled, stiffness, damping, orientation: 'vertical' })
  const count = Math.max(4, Math.min(80, Math.floor(segments)))
  const pad = 8
  const bottom = useTransform(range.position, (p) => `calc(${pad}px + (100% - ${pad * 2}px) * ${p})`)
  const text = formatValue(range.value, { decimals, unit, prefix })

  return (
    <div
      {...props}
      {...range.trackProps}
      {...range.thumbProps}
      data-slot="level-slider"
      style={{ ...range.trackProps.style, ...style, width, height, borderRadius: radius, ...(trackColor ? { backgroundColor: trackColor } : null) }}
      className={cn(
        'relative select-none bg-zinc-200 outline-none ring-1 ring-inset ring-black/10 focus-visible:ring-2 focus-visible:ring-[#65a30d] dark:bg-zinc-900 dark:ring-white/10 dark:focus-visible:ring-[#a3e635]',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-ns-resize',
        className,
      )}
    >
      {name && <input type="hidden" name={name} value={range.value} />}
      <div aria-hidden="true" style={{ gap, inset: pad }} className="pointer-events-none absolute flex flex-col-reverse">
        {Array.from({ length: count }, (_, index) => {
          const blend = count > 1 ? (index / (count - 1)) * 100 : 0
          const colour = `color-mix(in oklab, ${highColor} ${blend.toFixed(1)}%, ${lowColor})`
          const lit = (index + 0.5) / count <= range.fraction
          return (
            <span
              key={index}
              style={{ borderRadius: segmentRadius, ...(lit ? { backgroundColor: colour, boxShadow: glow ? `0 0 ${glow}px color-mix(in oklab, ${colour} 60%, transparent)` : undefined } : null) }}
              className={cn('w-full flex-1 transition-[background-color,box-shadow] duration-100 motion-reduce:transition-none', !lit && 'bg-zinc-300 dark:bg-zinc-800')}
            />
          )
        })}
      </div>
      {showHandle && (
        <motion.span aria-hidden="true" style={{ bottom, y: '50%', ...(thumbColor ? { backgroundColor: thumbColor } : null) }} className="pointer-events-none absolute -inset-x-1.5 h-2 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.45)] ring-1 ring-black/10" />
      )}
      {showValue && (
        <motion.output
          aria-hidden="true"
          style={{ bottom, y: '50%' }}
          className={cn('pointer-events-none absolute rounded-md bg-zinc-900 px-2 py-1 font-mono text-xs tabular-nums text-white dark:bg-white dark:text-zinc-900', valueSide === 'right' ? 'left-full ml-4' : 'right-full mr-4')}
        >
          {text}
        </motion.output>
      )}
    </div>
  )
}

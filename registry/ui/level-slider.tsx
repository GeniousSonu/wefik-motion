'use client'

import { motion, useTransform } from 'motion/react'
import { useRange, type RangeProps } from '@/hooks/wefik/use-range'
import { cn } from '@/lib/utils'

const PAD = 8 // inside the track, in pixels
const along = (fraction: number) => `calc(${PAD}px + (100% - ${PAD * 2}px) * ${fraction})`

export type LevelSliderProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  RangeProps & {
    /** How many lights the meter has. */
    segments?: number
    /** Shown after the number in the bubble. */
    unit?: string
  }

/** A tall level meter you drag up and down. Lights fill from the bottom, lime through amber, and a bubble beside the handle reads the level. */
export function LevelSlider({ min, max, step, value, defaultValue, onValueChange, disabled, name, segments = 24, unit = '', className, ...props }: LevelSliderProps) {
  const range = useRange({ min, max, step, value, defaultValue, onValueChange, disabled, orientation: 'vertical' })
  const count = Math.max(4, Math.floor(segments))
  const bottom = useTransform(range.position, along)

  return (
    <div
      {...props}
      {...range.trackProps}
      {...range.thumbProps}
      data-slot="level-slider"
      className={cn(
        'relative h-64 w-14 select-none rounded-2xl bg-zinc-200 outline-none ring-1 ring-inset ring-black/10 focus-visible:ring-2 focus-visible:ring-[#65a30d] dark:bg-zinc-900 dark:ring-white/10',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-ns-resize',
        className,
      )}
    >
      {name && <input type="hidden" name={name} value={range.value} />}
      <div aria-hidden="true" className="pointer-events-none absolute inset-2 flex flex-col-reverse gap-1">
        {Array.from({ length: count }, (_, index) => {
          const hue = 96 - 70 * (index / (count - 1))
          const lit = (index + 0.5) / count <= range.fraction
          return (
            <span
              key={index}
              style={lit ? { backgroundColor: `hsl(${hue} 85% 52%)`, boxShadow: `0 0 8px hsl(${hue} 90% 55% / 0.55)` } : undefined}
              className={cn('w-full flex-1 rounded-[3px] transition-[background-color,box-shadow] duration-100 motion-reduce:transition-none', !lit && 'bg-zinc-300 dark:bg-zinc-800')}
            />
          )
        })}
      </div>
      <motion.span aria-hidden="true" style={{ bottom, y: '50%' }} className="pointer-events-none absolute -inset-x-1.5 h-2 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.45)] ring-1 ring-black/10" />
      <motion.output aria-hidden="true" style={{ bottom, y: '50%' }} className="pointer-events-none absolute left-full ml-4 rounded-md bg-zinc-900 px-2 py-1 font-mono text-xs tabular-nums text-white dark:bg-white dark:text-zinc-900">
        {range.value}
        {unit}
      </motion.output>
    </div>
  )
}

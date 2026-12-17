'use client'

import { motion, useSpring, useTransform } from 'motion/react'
import { useId } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useRange, type RangeProps } from '@/hooks/wefik/use-range'
import { cn } from '@/lib/utils'

const HALF = 24 // half the track's height, in pixels
const centre = (fraction: number) => `calc(${HALF}px + (100% - ${HALF * 2}px) * ${fraction})`

export type LiquidSliderProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> & RangeProps

/** A slider filled with liquid. The edge of the fill is a blob that trails the pointer on a loose spring, so fast moves stretch it and a stop makes it wobble. */
export function LiquidSlider({ min, max, step, value, defaultValue, onValueChange, disabled, name, className, ...props }: LiquidSliderProps) {
  const motionSafe = useMotionSafe()
  const goo = useId().replace(/[^\w-]/g, '')
  const range = useRange({ min, max, step, value, defaultValue, onValueChange, disabled })
  const blob = useSpring(range.position, { stiffness: 240, damping: 11 })
  const lead = motionSafe ? blob : range.position
  const fill = useTransform(range.position, centre)
  const blobLeft = useTransform(lead, (p) => `calc((100% - ${HALF * 2}px) * ${p})`)
  const dot = useTransform(range.position, (p) => `calc(${HALF - 6}px + (100% - ${HALF * 2}px) * ${p})`)

  return (
    <div
      {...props}
      {...range.trackProps}
      {...range.thumbProps}
      data-slot="liquid-slider"
      style={{ ...range.trackProps.style, ...props.style }}
      className={cn(
        'relative h-12 w-full min-w-48 select-none overflow-hidden rounded-full bg-zinc-200 outline-none ring-1 ring-inset ring-black/10 focus-visible:ring-2 focus-visible:ring-[#65a30d] dark:bg-zinc-800 dark:ring-white/10',
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        className,
      )}
    >
      {name && <input type="hidden" name={name} value={range.value} />}
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <defs>
          {/* Blur, then cut hard on the alpha: shapes that come close melt into one. */}
          <filter id={goo}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
            <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
          </filter>
        </defs>
      </svg>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ filter: motionSafe ? `url(#${goo})` : undefined }}>
        <motion.div style={{ width: fill }} className="absolute inset-y-0 left-0 rounded-l-full bg-[#84cc16] dark:bg-[#a3e635]" />
        <motion.div style={{ left: blobLeft }} className="absolute top-0 size-12 rounded-full bg-[#84cc16] dark:bg-[#a3e635]" />
      </div>
      <motion.span aria-hidden="true" style={{ left: dot }} className="pointer-events-none absolute top-1/2 size-3 -translate-y-1/2 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.35)]" />
    </div>
  )
}

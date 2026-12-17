'use client'

import { motion, useTransform } from 'motion/react'
import { useRange, type RangeProps } from '@/hooks/wefik/use-range'
import { cn } from '@/lib/utils'

const START = -135 // degrees from straight up, turning clockwise
const SWEEP = 270
const TICKS = 28

/** Where a pointer is on the dial, 0 to 1 around its 270 degree sweep. The gap at the bottom counts as the nearer end. */
export function dialFraction(pointer: { clientX: number; clientY: number }, box: DOMRect): number {
  const angle = (Math.atan2(pointer.clientX - (box.left + box.width / 2), -(pointer.clientY - (box.top + box.height / 2))) * 180) / Math.PI
  return (Math.min(-START, Math.max(START, angle)) - START) / SWEEP
}

const spot = (degrees: number, radius: number) => {
  const radians = (degrees * Math.PI) / 180
  return { x: 50 + radius * Math.sin(radians), y: 50 - radius * Math.cos(radians) }
}
const arcStart = spot(START, 40)
const arcEnd = spot(START + SWEEP, 40)
const arc = `M${arcStart.x} ${arcStart.y}A40 40 0 1 1 ${arcEnd.x} ${arcEnd.y}`

export type DialSliderProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  RangeProps & {
    /** Width and height, in pixels. */
    size?: number
    /** Shown after the number in the middle. */
    unit?: string
  }

/** A rotary knob. Drag round it like a real one; a ring of ticks and an arc show how far it has turned. */
export function DialSlider({ min = 0, max = 100, step, value, defaultValue, onValueChange, disabled, name, size = 160, unit = '', className, style, ...props }: DialSliderProps) {
  const range = useRange({ min, max, step, value, defaultValue, onValueChange, disabled, fractionFrom: dialFraction })
  const turn = useTransform(range.position, (p) => START + p * SWEEP)
  const lit = Math.round(range.fraction * (TICKS - 1))

  return (
    <div
      {...props}
      {...range.trackProps}
      {...range.thumbProps}
      data-slot="dial-slider"
      style={{ ...range.trackProps.style, ...style, width: size, height: size, touchAction: 'none' }}
      className={cn('relative select-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#65a30d]', disabled ? 'cursor-not-allowed opacity-50' : 'cursor-grab active:cursor-grabbing', className)}
    >
      {name && <input type="hidden" name={name} value={range.value} />}
      <svg aria-hidden="true" viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full">
        {Array.from({ length: TICKS }, (_, index) => {
          const degrees = START + (index / (TICKS - 1)) * SWEEP
          const from = spot(degrees, 44)
          const to = spot(degrees, index % 3 === 0 ? 48.5 : 47)
          return <line key={index} x1={from.x} y1={from.y} x2={to.x} y2={to.y} strokeWidth={index % 3 === 0 ? 1.4 : 0.9} strokeLinecap="round" className={cn('transition-colors duration-150', index <= lit && range.fraction > 0 ? 'stroke-[#65a30d] dark:stroke-[#a3e635]' : 'stroke-zinc-400/70 dark:stroke-zinc-600')} />
        })}
        <path d={arc} fill="none" strokeWidth="2.2" strokeLinecap="round" className="stroke-zinc-200 dark:stroke-zinc-800" />
        <motion.path d={arc} fill="none" strokeWidth="2.2" strokeLinecap="round" style={{ pathLength: range.position }} className="stroke-[#65a30d] dark:stroke-[#a3e635]" />
      </svg>
      {/* The knob: a brushed disc that turns, with a notch to read it by. */}
      <motion.div
        aria-hidden="true"
        style={{ rotate: turn }}
        className="pointer-events-none absolute inset-[15%] rounded-full bg-[conic-gradient(from_0deg,#e4e4e7,#a1a1aa,#f4f4f5,#a1a1aa,#e4e4e7)] shadow-[0_6px_14px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.8)] ring-1 ring-black/15 dark:bg-[conic-gradient(from_0deg,#3f3f46,#18181b,#52525b,#18181b,#3f3f46)] dark:shadow-[0_6px_14px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.18)] dark:ring-white/10"
      >
        <span className="absolute left-1/2 top-[7%] h-[24%] w-[5%] -translate-x-1/2 rounded-full bg-[#65a30d] dark:bg-[#a3e635]" />
      </motion.div>
      <output aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center font-mono text-sm font-medium tabular-nums text-zinc-800 dark:text-zinc-100">
        <span className="rounded-full bg-white/70 px-2 py-0.5 backdrop-blur-sm dark:bg-black/40">
          {range.value}
          {unit}
        </span>
      </output>
    </div>
  )
}

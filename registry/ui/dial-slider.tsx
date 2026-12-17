'use client'

import { motion, useTransform } from 'motion/react'
import { useRange, type RangeProps } from '@/hooks/wefik/use-range'
import { colorVars, formatValue, type RangeColors } from '@/lib/wefik/range'
import { cn } from '@/lib/utils'

/** Where a pointer is on the dial, 0 to 1 around its sweep (270 degrees unless told otherwise). The gap at the bottom counts as the nearer end. */
export function dialFraction(pointer: { clientX: number; clientY: number }, box: DOMRect, sweep = 270): number {
  const half = sweep / 2
  const angle = (Math.atan2(pointer.clientX - (box.left + box.width / 2), -(pointer.clientY - (box.top + box.height / 2))) * 180) / Math.PI
  return (Math.min(half, Math.max(-half, angle)) + half) / sweep
}

const spot = (degrees: number, radius: number) => {
  const radians = (degrees * Math.PI) / 180
  return { x: 50 + radius * Math.sin(radians), y: 50 - radius * Math.cos(radians) }
}

export type DialSliderProps = Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> &
  RangeProps &
  RangeColors & {
    /** Width and height, in pixels. */
    size?: number
    /** How far round the dial turns, in degrees. 360 is a full circle. */
    sweep?: number
    /** How many tick marks ring the dial. 0 for none. */
    ticks?: number
    /** Every this many ticks, a longer one. */
    majorEvery?: number
    /** The arc's thickness. 0 hides it. */
    arcWidth?: number
    /** How big the knob is, as a percentage of the dial. */
    knobSize?: number
    /** How the knob looks: brushed metal, a flat disc (which takes the handle colour), or a plain ring. */
    knobStyle?: 'brushed' | 'flat' | 'ring'
    /** What marks the knob's turn: a notch, a dot or nothing. */
    indicator?: 'notch' | 'dot' | 'none'
    /** The number in the middle. */
    showValue?: boolean
    /** Captions for the smallest and largest value at the ends of the sweep. */
    showRange?: boolean
    /** Shown after the number. */
    unit?: string
    /** Shown before the number. */
    prefix?: string
    /** How many digits follow the decimal point. */
    decimals?: number
    /** A soft light around the arc, in pixels. 0 for none. */
    glow?: number
  }

/** A rotary knob. Drag round it like a real one; a ring of ticks and an arc show how far it has turned. */
export function DialSlider({
  min = 0,
  max = 100,
  step,
  value,
  defaultValue,
  onValueChange,
  disabled,
  name,
  stiffness,
  damping,
  size = 160,
  sweep: sweepProp = 270,
  ticks = 28,
  majorEvery = 3,
  arcWidth = 2.2,
  knobSize = 70,
  knobStyle = 'brushed',
  indicator = 'notch',
  showValue = true,
  showRange = false,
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
}: DialSliderProps) {
  const sweep = Math.max(90, Math.min(340, sweepProp))
  const start = -sweep / 2
  const range = useRange({ min, max, step, value, defaultValue, onValueChange, disabled, stiffness, damping, fractionFrom: (pointer, box) => dialFraction(pointer, box, sweep) })
  const turn = useTransform(range.position, (p) => start + p * sweep)
  const count = Math.max(0, Math.min(90, Math.floor(ticks)))
  const lit = Math.round(range.fraction * (count - 1))
  const from = spot(start, 40)
  const to = spot(start + sweep, 40)
  const arc = `M${from.x} ${from.y}A40 40 0 ${sweep > 180 ? 1 : 0} 1 ${to.x} ${to.y}`
  const inset = (100 - Math.max(30, Math.min(90, knobSize))) / 2
  const text = formatValue(range.value, { decimals, unit, prefix })

  return (
    <div
      {...props}
      {...range.trackProps}
      {...range.thumbProps}
      data-slot="dial-slider"
      style={{ ...range.trackProps.style, ...colorVars({ accent, trackColor, thumbColor }), ...style, width: size, height: size, touchAction: 'none' }}
      className={cn('relative select-none rounded-full outline-none [--a:#65a30d] focus-visible:ring-2 focus-visible:ring-[var(--a)] dark:[--a:#a3e635]', disabled ? 'cursor-not-allowed opacity-50' : 'cursor-grab active:cursor-grabbing', className)}
    >
      {name && <input type="hidden" name={name} value={range.value} />}
      <svg aria-hidden="true" viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full overflow-visible">
        {Array.from({ length: count }, (_, index) => {
          const degrees = start + (count > 1 ? index / (count - 1) : 0) * sweep
          const major = majorEvery > 0 && index % majorEvery === 0
          const a = spot(degrees, 44)
          const b = spot(degrees, major ? 48.5 : 47)
          return <line key={index} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={major ? 1.4 : 0.9} strokeLinecap="round" className={cn('transition-colors duration-150', index <= lit && range.fraction > 0 ? 'stroke-[var(--a)]' : 'stroke-[var(--t,#a1a1aa)] opacity-70 dark:stroke-[var(--t,#52525b)]')} />
        })}
        {arcWidth > 0 && (
          <>
            <path d={arc} fill="none" strokeWidth={arcWidth} strokeLinecap="round" className="stroke-[var(--t,#e4e4e7)] dark:stroke-[var(--t,#27272a)]" />
            <motion.path d={arc} fill="none" strokeWidth={arcWidth} strokeLinecap="round" style={{ pathLength: range.position, filter: glow ? `drop-shadow(0 0 ${glow / 3}px var(--a))` : undefined }} className="stroke-[var(--a)]" />
          </>
        )}
      </svg>
      {/* The knob: a disc that turns, with a mark to read it by. */}
      <motion.div
        aria-hidden="true"
        style={{ rotate: turn, inset: `${inset}%`, ...(thumbColor && knobStyle === 'flat' ? { background: thumbColor } : null) }}
        className={cn(
          'pointer-events-none absolute rounded-full',
          knobStyle === 'brushed' &&
            'bg-[conic-gradient(from_0deg,#e4e4e7,#a1a1aa,#f4f4f5,#a1a1aa,#e4e4e7)] shadow-[0_6px_14px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.8)] ring-1 ring-black/15 dark:bg-[conic-gradient(from_0deg,#3f3f46,#18181b,#52525b,#18181b,#3f3f46)] dark:shadow-[0_6px_14px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.18)] dark:ring-white/10',
          knobStyle === 'flat' && 'bg-zinc-100 shadow-[0_3px_8px_rgba(0,0,0,0.25)] ring-1 ring-black/10 dark:bg-zinc-800 dark:ring-white/10',
          knobStyle === 'ring' && 'ring-[3px] ring-zinc-300 dark:ring-zinc-700',
        )}
      >
        {indicator === 'notch' && <span className="absolute left-1/2 top-[7%] h-[24%] w-[5%] -translate-x-1/2 rounded-full bg-[var(--a)]" />}
        {indicator === 'dot' && <span className="absolute left-1/2 top-[10%] size-[9%] -translate-x-1/2 rounded-full bg-[var(--a)]" />}
      </motion.div>
      {showValue && (
        <output aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center font-mono text-sm font-medium tabular-nums text-zinc-800 dark:text-zinc-100">
          <span className="rounded-full bg-white/70 px-2 py-0.5 backdrop-blur-sm dark:bg-black/40">{text}</span>
        </output>
      )}
      {showRange && (
        <>
          <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-[14%] font-mono text-[10px] text-zinc-600 dark:text-zinc-400">
            {formatValue(min, { decimals, unit, prefix })}
          </span>
          <span aria-hidden="true" className="pointer-events-none absolute right-[14%] bottom-0 font-mono text-[10px] text-zinc-600 dark:text-zinc-400">
            {formatValue(max, { decimals, unit, prefix })}
          </span>
        </>
      )}
    </div>
  )
}
